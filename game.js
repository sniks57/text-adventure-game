const readline = require('readline');
const fs = require('fs');

// ==================== ДАННЫЕ ИГРЫ ====================

const locations = {
    "forest_entrance": {
        id: "forest_entrance",
        name: "Опушка леса",
        description: "Вы стоите на опушке густого леса. Высокие деревья окружают вас со всех сторон. На севере виднеется тропинка, ведущая вглубь леса. На востоке слышен шум реки. На юге виднеется деревня.",
        exits: { "север": "deep_forest", "восток": "river_bank", "юг": "village" },
        items: ["лечебная_трава", "старый_кинжал"],
        npcs: []
    },
    "deep_forest": {
        id: "deep_forest",
        name: "Глубокий лес",
        description: "Лес становится гуще. Солнечный свет едва пробивается сквозь кроны деревьев. На западе виднеется темная пещера. На востоке слышен волчий вой.",
        exits: { "юг": "forest_entrance", "запад": "cave", "восток": "wolf_den" },
        items: ["гриб_силы", "веревка"],
        npcs: ["старый_отшельник"]
    },
    "village": {
        id: "village",
        name: "Деревня",
        description: "Небольшая уютная деревня. Кузнец работает у наковальни, а в таверне слышны веселые голоса.",
        exits: { "север": "forest_entrance", "восток": "market" },
        items: ["хлеб", "факел"],
        npcs: ["кузнец", "трактирщик"]
    },
    "river_bank": {
        id: "river_bank",
        name: "Берег реки",
        description: "Широкая река с чистой водой. На берегу сидит рыбак с удочкой. Мост ведет на восточный берег.",
        exits: { "запад": "forest_entrance", "восток": "dark_meadow" },
        items: ["рыба", "гладкий_камень"],
        npcs: ["рыбак"]
    },
    "cave": {
        id: "cave",
        name: "Темная пещера",
        description: "Внутри пещеры темно и сыро. Вы слышите капание воды и тяжелое дыхание в глубине.",
        exits: { "восток": "deep_forest" },
        items: ["золотая_монета", "древний_свиток"],
        npcs: ["дракон"]
    },
    "wolf_den": {
        id: "wolf_den",
        name: "Волчье логово",
        description: "Опасное место, где обитают дикие волки. Земля усыпана костями мелких животных.",
        exits: { "запад": "deep_forest" },
        items: ["волчья_шкура"],
        npcs: ["волк"]
    },
    "market": {
        id: "market",
        name: "Рыночная площадь",
        description: "Оживленная площадь с торговыми рядами. Торговец громко зазывает покупателей.",
        exits: { "запад": "village" },
        items: ["зелье_здоровья", "меч"],
        npcs: ["торговец"]
    },
    "dark_meadow": {
        id: "dark_meadow",
        name: "Темный луг",
        description: "Мрачное открытое пространство. Трава здесь черного цвета, а небо затянуто тучами. Среди камней бродят скелеты.",
        exits: { "запад": "river_bank" },
        items: ["черный_цветок", "кость_нежити"],
        npcs: ["скелет"]
    }
};

const npcs = {
    "старый_отшельник": {
        id: "старый_отшельник",
        name: "Старый отшельник",
        dialogues: {
            "приветствие": "Приветствую, путник. Давно я не видел людей в этом лесу.",
            "квест": "Если ты убьешь волка в логове на востоке, я дам тебе ценный амулет.",
            "прощание": "Будь осторожен. Лес хранит много тайн."
        },
        quest: { id: "kill_wolf", description: "Убить волка в волчьем логове", reward: { item: "амулет_силы", exp: 100 }, completed: false },
        isFriendly: true
    },
    "кузнец": {
        id: "кузнец",
        name: "Кузнец",
        dialogues: {
            "приветствие": "Добрый день! Нужно оружие или броня?",
            "торговля": "Могу предложить тебе стальной меч за 3 золотые монеты.",
            "прощание": "Приходи еще!"
        },
        quest: null,
        isFriendly: true
    },
    "трактирщик": {
        id: "трактирщик",
        name: "Трактирщик",
        dialogues: {
            "приветствие": "Добро пожаловать в мою таверну!",
            "слухи": "Говорят, в темной пещере на западе живет дракон с сокровищами.",
            "прощание": "Хорошего дня!"
        },
        quest: null,
        isFriendly: true
    },
    "рыбак": {
        id: "рыбак",
        name: "Рыбак",
        dialogues: {
            "приветствие": "Эй, не шуми! Рыбу распугаешь.",
            "квест": "Принеси мне 2 рыбы, и я дам тебе удочку.",
            "прощание": "Удачи!"
        },
        quest: { id: "bring_fish", description: "Принести 2 рыбы", reward: { item: "удочка", exp: 50 }, completed: false },
        isFriendly: true
    },
    "торговец": {
        id: "торговец",
        name: "Торговец",
        dialogues: {
            "приветствие": "Покупай! Продавай! Все лучшее только у меня!",
            "торговля": "Могу обменять зелье здоровья на гладкий камень.",
            "прощание": "Заходи еще!"
        },
        quest: null,
        isFriendly: true
    },
    "дракон": {
        id: "дракон",
        name: "Дракон",
        dialogues: { "рык": "РРРРААААРРР! Кто посмел войти в мою пещеру?!" },
        quest: null,
        isFriendly: false,
        stats: { health: 150, strength: 25, exp: 200 }
    },
    "волк": {
        id: "волк",
        name: "Серый волк",
        dialogues: { "рык": "ВУУУУФ! Волк готовится к атаке!" },
        quest: null,
        isFriendly: false,
        stats: { health: 50, strength: 10, exp: 75 }
    },
    "скелет": {
        id: "скелет",
        name: "Скелет-воин",
        dialogues: { "лязг": "*Лязг костей* Скелет поднимает меч!" },
        quest: null,
        isFriendly: false,
        stats: { health: 80, strength: 15, exp: 120 }
    }
};

const items = {
    "лечебная_трава": { id: "лечебная_трава", name: "Лечебная трава", effect: "heal", value: 30, weight: 1, description: "Восстанавливает 30 здоровья" },
    "старый_кинжал": { id: "старый_кинжал", name: "Старый кинжал", effect: "weapon", value: 8, weight: 2, description: "Слабое оружие (+8 к силе)" },
    "гриб_силы": { id: "гриб_силы", name: "Гриб силы", effect: "buff", value: 5, weight: 1, description: "Временно увеличивает силу на 5" },
    "веревка": { id: "веревка", name: "Веревка", effect: "utility", value: 0, weight: 1, description: "Может пригодиться" },
    "хлеб": { id: "хлеб", name: "Хлеб", effect: "heal", value: 15, weight: 1, description: "Восстанавливает 15 здоровья" },
    "факел": { id: "факел", name: "Факел", effect: "utility", value: 0, weight: 1, description: "Освещает темные места" },
    "рыба": { id: "рыба", name: "Рыба", effect: "heal", value: 20, weight: 2, description: "Восстанавливает 20 здоровья" },
    "гладкий_камень": { id: "гладкий_камень", name: "Гладкий камень", effect: "trade", value: 10, weight: 3, description: "Красивый камень для торговли" },
    "золотая_монета": { id: "золотая_монета", name: "Золотая монета", effect: "currency", value: 50, weight: 0.1, description: "Деньги" },
    "древний_свиток": { id: "древний_свиток", name: "Древний свиток", effect: "knowledge", value: 0, weight: 1, description: "Содержит древние знания (+50 опыта)" },
    "волчья_шкура": { id: "волчья_шкура", name: "Волчья шкура", effect: "trade", value: 30, weight: 3, description: "Ценный трофей" },
    "зелье_здоровья": { id: "зелье_здоровья", name: "Зелье здоровья", effect: "heal", value: 50, weight: 1, description: "Восстанавливает 50 здоровья" },
    "меч": { id: "меч", name: "Стальной меч", effect: "weapon", value: 15, weight: 4, description: "Хорошее оружие (+15 к силе)" },
    "черный_цветок": { id: "черный_цветок", name: "Черный цветок", effect: "trade", value: 40, weight: 1, description: "Редкий ингредиент" },
    "кость_нежити": { id: "кость_нежити", name: "Кость нежити", effect: "trade", value: 25, weight: 2, description: "Трофей с нежити" },
    "амулет_силы": { id: "амулет_силы", name: "Амулет силы", effect: "buff", value: 10, weight: 1, description: "Постоянно увеличивает силу на 10" },
    "удочка": { id: "удочка", name: "Удочка", effect: "utility", value: 0, weight: 2, description: "Позволяет ловить рыбу" }
};

// ==================== КЛАСС ИГРОКА ====================

class Player {
    constructor(name) {
        this.name = name;
        this.health = 100;
        this.maxHealth = 100;
        this.strength = 10;
        this.level = 1;
        this.experience = 0;
        this.experienceToLevel = 100;
        this.inventory = [];
        this.currentLocation = "forest_entrance";
        this.completedQuests = [];
        this.history = [];
        this.equippedWeapon = null;
    }

    addExperience(exp) {
        this.experience += exp;
        this.history.push(`Получено ${exp} опыта`);
        while (this.experience >= this.experienceToLevel) {
            this.levelUp();
        }
    }

    levelUp() {
        this.level++;
        this.experience -= this.experienceToLevel;
        this.experienceToLevel = Math.floor(this.experienceToLevel * 1.5);
        this.maxHealth += 20;
        this.health = this.maxHealth;
        this.strength += 5;
        this.history.push(`Уровень повышен! Теперь вы ${this.level} уровня!`);
    }

    addItem(itemId) {
        if (items[itemId]) {
            this.inventory.push(itemId);
            this.history.push(`Подобран предмет: ${items[itemId].name}`);
        }
    }

    removeItem(itemId) {
        const index = this.inventory.indexOf(itemId);
        if (index > -1) {
            this.inventory.splice(index, 1);
            return true;
        }
        return false;
    }

    useItem(itemId) {
        if (!this.inventory.includes(itemId)) return false;
        const item = items[itemId];
        switch(item.effect) {
            case "heal":
                this.health = Math.min(this.maxHealth, this.health + item.value);
                this.history.push(`Использовано: ${item.name}. Здоровье: ${this.health}`);
                break;
            case "weapon":
                this.equippedWeapon = itemId;
                this.history.push(`Экипировано оружие: ${item.name}`);
                break;
            case "buff":
                this.strength += item.value;
                this.history.push(`Сила увеличена на ${item.value}`);
                break;
            case "knowledge":
                this.addExperience(50);
                break;
        }
        this.removeItem(itemId);
        return true;
    }

    takeDamage(damage) {
        this.health -= damage;
        if (this.health < 0) this.health = 0;
    }

    getAttackPower() {
        let power = this.strength;
        if (this.equippedWeapon && items[this.equippedWeapon]) {
            power += items[this.equippedWeapon].value;
        }
        return power;
    }

    isAlive() {
        return this.health > 0;
    }
}

// ==================== ИГРОВОЙ ДВИЖОК ====================

class Game {
    constructor() {
        this.player = null;
        this.rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });
        this.saveFileName = 'savegame.json';
    }

    async start() {
        console.clear();
        console.log("=".repeat(60));
        console.log("ТЕКСТОВАЯ ПРИКЛЮЧЕНЧЕСКАЯ ИГРА");
        console.log("=".repeat(60));
        console.log("\nДобро пожаловать в мир приключений!");

        if (fs.existsSync(this.saveFileName)) {
            const answer = await this.question("Найдено сохранение. Загрузить? (да/нет): ");
            if (answer.toLowerCase() === 'да') {
                this.loadGame();
                return;
            }
        }

        const name = await this.question("Введите имя вашего персонажа: ");
        this.player = new Player(name);
        console.log(`\nПриветствую, ${this.player.name}! Ваше приключение начинается...\n`);
        this.player.history.push(`Персонаж ${name} создан`);
        this.mainLoop();
    }

    question(prompt) {
        return new Promise((resolve) => {
            this.rl.question(prompt, (answer) => {
                resolve(answer);
            });
        });
    }

    showStatus() {
        console.log("\n" + "-".repeat(60));
        console.log(`Локация: ${locations[this.player.currentLocation].name}`);
        console.log(`Здоровье: ${this.player.health}/${this.player.maxHealth}`);
        console.log(`Сила: ${this.player.getAttackPower()}`);
        console.log(`Уровень: ${this.player.level} (${this.player.experience}/${this.player.experienceToLevel} опыта)`);
        console.log(`Инвентарь: ${this.player.inventory.length > 0 ? this.player.inventory.map(id => items[id].name).join(', ') : 'пусто'}`);
        if (this.player.equippedWeapon) {
            console.log(`Оружие: ${items[this.player.equippedWeapon].name}`);
        }
        console.log("-".repeat(60));
    }

    showLocation() {
        const loc = locations[this.player.currentLocation];
        console.log(`\n${loc.name}`);
        console.log(loc.description);
        
        console.log("\nВыходы:");
        for (let [direction, locationId] of Object.entries(loc.exits)) {
            console.log(`   - ${direction} -> ${locations[locationId].name}`);
        }

        if (loc.items.length > 0) {
            console.log("\nЗдесь можно найти:");
            loc.items.forEach(itemId => {
                console.log(`   - ${items[itemId].name} - ${items[itemId].description}`);
            });
        }

        if (loc.npcs.length > 0) {
            console.log("\nПерсонажи:");
            loc.npcs.forEach(npcId => {
                const npc = npcs[npcId];
                console.log(`   - ${npc.name} ${npc.isFriendly ? '(дружелюбный)' : '(враждебный)'}`);
            });
        }
    }

    showCommands() {
        console.log("\nДоступные команды:");
        console.log("   идти [направление] - переместиться в указанном направлении");
        console.log("   осмотреться - посмотреть вокруг");
        console.log("   взять [предмет] - подобрать предмет");
        console.log("   инвентарь - показать инвентарь");
        console.log("   использовать [предмет] - использовать предмет");
        console.log("   говорить [имя NPC] - поговорить с персонажем");
        console.log("   атаковать [имя NPC] - начать бой");
        console.log("   статус - показать состояние персонажа");
        console.log("   история - показать историю действий");
        console.log("   сохранить - сохранить игру");
        console.log("   загрузить - загрузить игру");
        console.log("   помощь - показать команды");
        console.log("   выход - выйти из игры");
    }

    async move(direction) {
        const loc = locations[this.player.currentLocation];
        if (loc.exits[direction]) {
            this.player.currentLocation = loc.exits[direction];
            this.player.history.push(`Перемещение: ${direction} -> ${locations[this.player.currentLocation].name}`);
            this.showLocation();
        } else {
            console.log("Туда нельзя идти!");
        }
    }

    async takeItem(itemName) {
        const itemId = itemName.toLowerCase().replace(/\s+/g, '_');
        const loc = locations[this.player.currentLocation];
        
        if (loc.items.includes(itemId)) {
            this.player.addItem(itemId);
            loc.items = loc.items.filter(id => id !== itemId);
            console.log(`Вы подобрали: ${items[itemId].name}`);
        } else {
            console.log("Здесь нет такого предмета!");
        }
    }

    async talkToNpc(npcName) {
        const npcId = npcName.toLowerCase().replace(/\s+/g, '_');
        const loc = locations[this.player.currentLocation];
        
        if (!loc.npcs.includes(npcId)) {
            console.log("Здесь нет такого персонажа!");
            return;
        }

        const npc = npcs[npcId];
        if (!npc.isFriendly) {
            console.log(`\n${npc.name}: ${npc.dialogues[Object.keys(npc.dialogues)[0]]}`);
            return;
        }

        console.log(`\nРазговор с ${npc.name}:`);
        const dialogues = Object.entries(npc.dialogues);
        for (let [key, text] of dialogues) {
            console.log(`   [${key}]: ${text}`);
        }

        if (npc.quest && !npc.quest.completed) {
            console.log(`\nДоступен квест: ${npc.quest.description}`);
            const answer = await this.question("Принять квест? (да/нет): ");
            if (answer.toLowerCase() === 'да') {
                this.player.history.push(`Принят квест: ${npc.quest.description}`);
                console.log("Квест принят!");
            }
        }
    }

    async attack(npcName) {
        const npcId = npcName.toLowerCase().replace(/\s+/g, '_');
        const loc = locations[this.player.currentLocation];
        
        if (!loc.npcs.includes(npcId)) {
            console.log("Здесь нет такого персонажа!");
            return;
        }

        const npc = npcs[npcId];
        if (npc.isFriendly) {
            console.log("Вы не можете атаковать дружественного персонажа!");
            return;
        }

        console.log(`\nБой с ${npc.name} начался!`);
        return this.battle(npc);
    }

    async battle(enemy) {
        const enemyMaxHealth = enemy.stats.health;
        let currentEnemyHealth = enemyMaxHealth;

        while (this.player.isAlive() && currentEnemyHealth > 0) {
            console.log("\n" + "-".repeat(40));
            console.log(`Ваше здоровье: ${this.player.health}/${this.player.maxHealth}`);
            console.log(`Здоровье врага: ${currentEnemyHealth}/${enemyMaxHealth}`);
            
            const action = await this.question("\nДействие (атаковать/использовать [предмет]/убежать): ");
            const parts = action.toLowerCase().split(' ');
            const command = parts[0];
            const arg = parts.slice(1).join('_');

            if (command === 'атаковать') {
                const critChance = Math.random();
                let playerDamage = this.player.getAttackPower();
                if (critChance > 0.8) {
                    playerDamage *= 2;
                    console.log("Критический удар!");
                }
                currentEnemyHealth -= playerDamage;
                console.log(`Вы нанесли ${playerDamage} урона!`);
            } else if (command === 'использовать') {
                if (this.player.useItem(arg)) {
                    console.log(`Использован предмет: ${items[arg].name}`);
                } else {
                    console.log("У вас нет такого предмета!");
                    continue;
                }
            } else if (command === 'убежать') {
                if (Math.random() > 0.5) {
                    console.log("Вы успешно убежали!");
                    return;
                } else {
                    console.log("Не удалось убежать!");
                }
            }

            if (currentEnemyHealth > 0) {
                const enemyDamage = Math.max(0, enemy.stats.strength + Math.floor(Math.random() * 10) - 5);
                this.player.takeDamage(enemyDamage);
                console.log(`${enemy.name} наносит вам ${enemyDamage} урона!`);
            }

            if (!this.player.isAlive()) {
                console.log("\nВы погибли! Игра окончена.");
                console.log("Загрузите последнее сохранение или начните новую игру.");
                return;
            }
        }

        if (currentEnemyHealth <= 0) {
            console.log(`\nВы победили ${enemy.name}!`);
            this.player.addExperience(enemy.stats.exp);
            
            const loc = locations[this.player.currentLocation];
            loc.npcs = loc.npcs.filter(id => id !== enemy.id);
            
            this.checkQuests(enemy.id);
        }
    }

    checkQuests(enemyId) {
        for (let [npcId, npc] of Object.entries(npcs)) {
            if (npc.quest && !npc.quest.completed) {
                if ((npc.quest.id === 'kill_wolf' && enemyId === 'волк') ||
                    (npc.quest.id === 'bring_fish' && this.player.inventory.filter(id => id === 'рыба').length >= 2)) {
                    npc.quest.completed = true;
                    if (npc.quest.reward.item) {
                        this.player.addItem(npc.quest.reward.item);
                    }
                    this.player.addExperience(npc.quest.reward.exp);
                    console.log(`\nКвест "${npc.quest.description}" выполнен!`);
                    console.log(`Награда: ${items[npc.quest.reward.item].name} и ${npc.quest.reward.exp} опыта`);
                }
            }
        }
    }

    showInventory() {
        if (this.player.inventory.length === 0) {
            console.log("Пусто");
            return;

        }
        this.player.inventory.forEach((itemId, index) => {
            const item = items[itemId];
            console.log(`   ${index + 1}. ${item.name} - ${item.description}`);
        });
    }

    showHistory() {
        console.log("\nИстория действий:");
        if (this.player.history.length === 0) {
            console.log("История пуста");
            return;
        }
        this.player.history.slice(-10).forEach((entry, index) => {
            console.log(`   ${index + 1}. ${entry}`);
        });
    }

    saveGame() {
        const saveData = {
            player: {
                name: this.player.name,
                health: this.player.health,
                maxHealth: this.player.maxHealth,
                strength: this.player.strength,
                level: this.player.level,
                experience: this.player.experience,
                experienceToLevel: this.player.experienceToLevel,
                inventory: this.player.inventory,
                currentLocation: this.player.currentLocation,
                completedQuests: this.player.completedQuests,
                history: this.player.history,
                equippedWeapon: this.player.equippedWeapon
            },
            locations: locations,
            npcs: npcs,
            timestamp: new Date().toISOString()
        };
        fs.writeFileSync(this.saveFileName, JSON.stringify(saveData, null, 2));
        console.log("Игра сохранена!");
    }

    loadGame() {
        try {
            const saveData = JSON.parse(fs.readFileSync(this.saveFileName, 'utf8'));
            
            this.player = new Player(saveData.player.name);
            this.player.health = saveData.player.health;
            this.player.maxHealth = saveData.player.maxHealth;
            this.player.strength = saveData.player.strength;
            this.player.level = saveData.player.level;
            this.player.experience = saveData.player.experience;
            this.player.experienceToLevel = saveData.player.experienceToLevel;
            this.player.inventory = saveData.player.inventory;
            this.player.currentLocation = saveData.player.currentLocation;
            this.player.completedQuests = saveData.player.completedQuests;
            this.player.history = saveData.player.history;
            this.player.equippedWeapon = saveData.player.equippedWeapon;
            
            for (let locId in saveData.locations) {
                locations[locId].items = saveData.locations[locId].items;
                locations[locId].npcs = saveData.locations[locId].npcs;
            }
            
            for (let npcId in saveData.npcs) {
                if (npcs[npcId] && saveData.npcs[npcId].quest) {
                    npcs[npcId].quest.completed = saveData.npcs[npcId].quest.completed;
                }
            }
            
            console.log("Игра загружена!");
            this.showLocation();
            this.mainLoop();
        } catch (error) {
            console.log("Ошибка загрузки сохранения!");
            console.log(error.message);
        }
    }

    async processCommand(input) {
        const parts = input.toLowerCase().trim().split(/\s+/);
        const command = parts[0];
        const argument = parts.slice(1).join(' ');

        switch(command) {
            case 'идти':
                if (!argument) { console.log("Укажите направление!"); return; }
                await this.move(argument);
                break;
            case 'осмотреться':
                this.showLocation();
                break;
            case 'взять':
                if (!argument) { console.log("Укажите предмет!"); return; }
                await this.takeItem(argument);
                break;
            case 'инвентарь':
                this.showInventory();
                break;
            case 'использовать':
                if (!argument) { console.log("Укажите предмет!"); return; }
                const itemId = argument.replace(/\s+/g, '_');
                if (this.player.useItem(itemId)) {
                    console.log(`Использован предмет: ${items[itemId].name}`);
                } else {
                    console.log("У вас нет такого предмета!");
                }
                break;
            case 'говорить':
                if (!argument) { console.log("Укажите имя персонажа!"); return; }
                await this.talkToNpc(argument);
                break;
            case 'атаковать':
                if (!argument) { console.log("Укажите цель!"); return; }
                await this.attack(argument);
                break;
            case 'статус':
                this.showStatus();
                break;
            case 'история':
                this.showHistory();
                break;
            case 'сохранить':
                this.saveGame();
                break;
            case 'загрузить':
                this.loadGame();
                break;
            case 'помощь':
                this.showCommands();
                break;
            case 'выход':
                const answer = await this.question("Сохранить игру перед выходом? (да/нет): ");
                if (answer.toLowerCase() === 'да') this.saveGame();
                console.log("До свидания!");
                process.exit(0);
                break;
            default:
                console.log("Неизвестная команда. Введите 'помощь' для списка команд.");
        }
    }

    async mainLoop() {
        console.log("\nВведите 'помощь' для списка команд\n");
        this.showLocation();
        
        while (true) {
            if (!this.player || !this.player.isAlive()) {
                const answer = await this.question("\nЗагрузить последнее сохранение? (да/нет): ");
                if (answer.toLowerCase() === 'да') {
                    if (fs.existsSync(this.saveFileName)) {
                        this.loadGame();
                    } else {
                        console.log("Сохранение не найдено. Игра окончена.");
                        process.exit(0);
                    }
                } else {
                    console.log("Игра окончена. До свидания!");
                    process.exit(0);
                }
            }
            
            this.showStatus();
            const input = await this.question("\n> ");
            await this.processCommand(input);
        }
    }
}

// ==================== ЗАПУСК ИГРЫ ====================

const game = new Game();
game.start().catch(console.error);
