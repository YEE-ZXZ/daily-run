(() => {
  'use strict';

  const LOGIC_W = 480;
  const STEP = 1 / 60;
  const RUN_TIME = 180;
  const BOSS_AT = 120;
  const BOSS_RESPAWN_TIME = 80;
  const THREAT_START = 240;
  const THREAT_STEP = 60;
  const MAX_ENEMIES = 70;
  const DASH_COOLDOWN = 3.2;
  const DASH_TIME = 0.16;
  const DASH_SPEED = 820;
  const BAND_JOY_RADIUS = 40;
  const MAX_LEVEL = 20;
  const STORE_KEY = 'daily-run-v1';
  const JOY_RADIUS = 44;
  const PLAYER_BASE_SPEED = 270;
  const ENDLESS_CHUNK = 600;
  const ENDLESS_XP_MULT = 0.9;
  const ENDLESS_BUFF_INTERVAL = 90;
  const LEADERBOARD_API = 'https://daily-run-leaderboard.netlify.app/api/leaderboard';
  const LEADERBOARD_NAME_MAX = 12;
  const XP_TO_NEXT = [0, 6, 10, 14, 18, 23, 28, 34, 40, 47, 55, 64, 74, 85, 97, 110, 124, 139, 155, 172];

  const COLORS = {
    cyan: '#42f5ff',
    pink: '#ff3d8b',
    yellow: '#ffd166',
    green: '#62ff9b',
    violet: '#b388ff',
    red: '#ff5d7a',
    orange: '#ff8a5c',
    white: '#eaf6ff'
  };

  const UPGRADES = [
    { id: 'damage', name: '强力弹', icon: '✦', color: '#ff5d7a', max: 5, desc: '子弹伤害 +25%' },
    { id: 'rate', name: '连射', icon: '»', color: '#4be3ff', max: 5, desc: '射击间隔 -15%' },
    { id: 'multi', name: '多重弹', icon: '≡', color: '#ffb84d', max: 2, desc: '每次多发射 1 发子弹' },
    { id: 'pierce', name: '穿透', icon: '➤', color: '#b388ff', max: 2, desc: '子弹可多穿透 1 个敌人' },
    { id: 'crit', name: '弱点', icon: '✹', color: '#ff4d6d', max: 5, desc: '暴击率 +10%，暴击 2 倍' },
    { id: 'vitality', name: '体魄', icon: '♥', color: '#ff7ea8', max: 4, desc: '最大生命 +25，并回复 25' },
    { id: 'speed', name: '疾行', icon: '➜', color: '#5cffc4', max: 3, desc: '移动速度 +10%' },
    { id: 'magnet', name: '磁吸', icon: '◎', color: '#42f5ff', max: 3, desc: '经验拾取范围 +35%' },
    { id: 'regen', name: '再生', icon: '✚', color: '#63ff8b', max: 3, desc: '每秒回复 0.6 生命' },
    { id: 'nova', name: '新星', icon: '✺', color: '#ffd166', max: 2, desc: '周期释放范围冲击波' },
    { id: 'frost', name: '冰霜弹', icon: '❄', color: '#7be4ff', max: 3, desc: '命中减速 2 秒' },
    { id: 'lifesteal', name: '吸血', icon: '♥', color: '#ff6b9d', max: 3, desc: '击杀回复 1 生命' },
    { id: 'bounce', name: '回弹', icon: '↺', color: '#5cffc4', max: 2, desc: '子弹碰壁反弹 1 次' },
    { id: 'homing', name: '追踪', icon: '◉', color: '#b388ff', max: 2, desc: '子弹自动追踪最近敌人' },
    { id: 'shield', name: '护盾', icon: '◈', color: '#42f5ff', max: 2, desc: '每 14 秒获得 1 层护盾' },
    { id: 'explode', name: '爆裂', icon: '✸', color: '#ff8a5c', max: 3, desc: '击杀时引发小范围爆炸' },
    { id: 'armor', name: '护甲', icon: '⬢', color: '#9fb4ff', max: 4, desc: '受到的伤害 -8%' },
    { id: 'critdmg', name: '暴伤', icon: '✶', color: '#ff7a66', max: 3, desc: '暴击伤害 +50%' },
    { id: 'xpGain', name: '汲取', icon: '✧', color: '#b6ffda', max: 4, desc: '经验获取 +20%' },
    { id: 'giant', name: '巨弹', icon: '⬤', color: '#ffb86b', max: 3, desc: '子弹体积 +25%，伤害 +8%' },
    { id: 'spread', name: '散射', icon: '✳', color: '#ff9de2', max: 2, desc: '额外发射 2 发散射子弹（65% 伤害）' },
    { id: 'armorPen', name: '破甲', icon: '⛏', color: '#ffb84d', max: 2, desc: '子弹无视敌人 25% 护甲' },
    { id: 'thorns', name: '荆棘', icon: '✹', color: '#ff8a5c', max: 3, desc: '受击时对周围敌人造成反伤' },
    { id: 'recycle', name: '弹仓回收', icon: '↻', color: '#4be3ff', max: 3, desc: '击杀有 12% 概率立即重置射击' },
    { id: 'execute', name: '处决', icon: '⚔', color: '#ff5d7a', max: 3, desc: '对生命低于 35% 的敌人伤害 +15%' },
    { id: 'luck', name: '幸运', icon: '☘', color: '#62ff9b', max: 3, desc: '道具掉落率 +20%，经验获取 +10%' },
    { id: 'chain', name: '连锁闪电', icon: 'ϟ', color: '#ffe066', max: 3, desc: '命中时概率电击附近敌人' },
    { id: 'loot', name: '寻宝雷达', icon: '❖', color: '#ffe066', max: 4, endlessOnly: true, desc: '道具掉落率 +40%，拾取范围 +15%' },
    { id: 'overclock', name: '超频核心', icon: 'ϟ', color: '#ffb84d', max: Infinity, endlessOnly: true, desc: '伤害 +5%，射击间隔 -2%（无限叠加）' },
    { id: 'bio', name: '生命回路', icon: '♻', color: '#63ff8b', max: Infinity, endlessOnly: true, desc: '最大生命 +8，每秒回复 +0.1（无限叠加）' },
    { id: 'echo', name: '无尽回响', icon: '◌', color: '#b388ff', max: Infinity, endlessOnly: true, desc: '每 5 次击杀触发一次回响爆炸（无限叠加）' },
    { id: 'resonance', name: '星域共鸣', icon: '✦', color: '#ff9de2', max: Infinity, endlessOnly: true, desc: '暴击率 +3%，暴击伤害 +20%（无限叠加）' }
  ];

  const ITEMS = {
    heal: { name: '急救包', icon: '✚', color: '#62ff9b' },
    rapid: { name: '超频芯片', icon: '↯', color: '#ffd166' },
    magnet: { name: '引力核心', icon: '◎', color: '#42f5ff' },
    bomb: { name: '湮灭弹', icon: '✸', color: '#ff8a5c' }
  };

  const FALLBACKS = [
    { id: 'heal', name: '应急补给', icon: '✚', color: '#63ff8b', desc: '立即回复 40 生命', fallback: true },
    { id: 'bonus', name: '战利品', icon: '◆', color: '#ffd166', desc: '立即获得 300 分', fallback: true },
    { id: 'healSmall', name: '小急救', icon: '✚', color: '#63ff8b', desc: '立即回复 20 生命', fallback: true },
    { id: 'bonusSmall', name: '小战利品', icon: '◆', color: '#ffd166', desc: '立即获得 150 分', fallback: true }
  ];

  const UPGRADE_MAP = {};
  for (const u of [...UPGRADES, ...FALLBACKS]) UPGRADE_MAP[u.id] = u;

  const UPGRADE_PREVIEW_FIELDS = {
    damage: [['子弹伤害', (p) => Math.round(p.damage)]],
    rate: [['射击间隔', (p) => `${p.fireInterval.toFixed(2)}s`]],
    multi: [['子弹数', (p) => p.multishot]],
    pierce: [['穿透', (p) => p.pierce]],
    crit: [['暴击率', (p) => `${Math.round(p.crit * 100)}%`]],
    vitality: [['生命上限', (p) => Math.round(p.maxHp)]],
    speed: [['移速', (p) => Math.round(p.speed)]],
    magnet: [['拾取范围', (p) => Math.round(p.pickup)]],
    regen: [['每秒回复', (p) => p.regen.toFixed(1)]],
    nova: [['冲击波', (p) => (p.nova ? `${p.nova}级` : '无')]],
    frost: [['减速', (p) => (p.frost ? `${Math.min(3, p.frost) * 16}%` : '无')]],
    lifesteal: [['击杀回复', (p) => p.lifesteal]],
    bounce: [['反弹', (p) => p.bounce]],
    homing: [['追踪', (p) => p.homing]],
    shield: [
      ['护盾上限', (p) => p.shieldMax],
      ['充能', (p) => (p.shieldMax ? `${p.shieldRecharge}s` : '—')]
    ],
    explode: [['击杀爆炸', (p) => (p.explode ? `${p.explode}级` : '无')]],
    armor: [['护甲', (p) => `${Math.round((p.armor || 0) * 100)}%`]],
    critdmg: [['暴击伤害', (p) => `${Math.round((p.critMul || 2) * 100)}%`]],
    xpGain: [['经验获取', (p) => `${Math.round((p.xpGain || 1) * 100)}%`]],
    giant: [
      ['子弹体积', (p) => `${Math.round((p.bulletSize || 1) * 100)}%`],
      ['子弹伤害', (p) => Math.round(p.damage)]
    ],
    spread: [['散射', (p) => p.spread]],
    armorPen: [['破甲', (p) => `${Math.round((p.armorPen || 0) * 100)}%`]],
    thorns: [['反伤', (p) => (p.thorns ? `${10 + p.thorns * 6}` : '无')]],
    recycle: [['重置概率', (p) => `${Math.round((p.recycle || 0) * 100)}%`]],
    execute: [['处决增伤', (p) => `${Math.round((p.execute || 0) * 100)}%`]],
    luck: [
      ['掉落率', (p) => `${Math.round((p.loot || 0) * 100)}%`],
      ['经验获取', (p) => `${Math.round((p.xpGain || 1) * 100)}%`]
    ],
    chain: [
      ['连锁概率', (p) => (p.chain ? `${Math.round((0.15 + p.chain * 0.1) * 100)}%` : '无')],
      ['连锁伤害', (p) => (p.chain ? `${Math.round((0.35 + p.chain * 0.1) * 100)}%` : '—')]
    ],
    loot: [
      ['掉落率', (p) => `${Math.round((p.loot || 0) * 100)}%`],
      ['拾取范围', (p) => Math.round(p.pickup)]
    ],
    overclock: [
      ['子弹伤害', (p) => Math.round(p.damage)],
      ['射击间隔', (p) => `${p.fireInterval.toFixed(2)}s`]
    ],
    bio: [
      ['生命上限', (p) => Math.round(p.maxHp)],
      ['每秒回复', (p) => p.regen.toFixed(1)]
    ],
    echo: [
      ['回响等级', (p) => (p.echo ? `${p.echo}级` : '无')],
      ['爆炸伤害', (p) => (p.echo ? `${12 + p.echo * 7}` : '无')]
    ],
    resonance: [
      ['暴击率', (p) => `${Math.round((p.crit || 0) * 100)}%`],
      ['暴击伤害', (p) => `${Math.round((p.critMul || 2) * 100)}%`]
    ],
    heal: [['当前生命', (p) => `${Math.ceil(p.hp)}/${Math.ceil(p.maxHp)}`]],
    healSmall: [['当前生命', (p) => `${Math.ceil(p.hp)}/${Math.ceil(p.maxHp)}`]]
  };

  const ENDLESS_BUFFS = [
    {
      id: 'firepower', name: '火力', icon: '✦', color: '#ff5d7a', desc: '伤害 +15%',
      apply(p) { p.damage *= 1.15; return { damage: 1.15 }; },
      remove(p, data) { p.damage /= data.damage; }
    },
    {
      id: 'rapid', name: '急射', icon: '»', color: '#4be3ff', desc: '射速 +15%',
      apply(p) { p.fireInterval /= 1.15; return { rate: 1.15 }; },
      remove(p, data) { p.fireInterval *= data.rate; }
    },
    {
      id: 'mobility', name: '疾走', icon: '➜', color: '#5cffc4', desc: '移速 +12%',
      apply(p) { p.speed *= 1.12; return { speed: 1.12 }; },
      remove(p, data) { p.speed /= data.speed; }
    },
    {
      id: 'vitality', name: '强韧', icon: '♥', color: '#ff7ea8', desc: '最大生命 +30',
      apply(p) { p.maxHp += 30; p.hp = Math.min(p.maxHp, p.hp + 30); return { maxHp: 30 }; },
      remove(p, data) { p.maxHp = Math.max(1, p.maxHp - data.maxHp); p.hp = Math.min(p.hp, p.maxHp); }
    },
    {
      id: 'crit', name: '锐利', icon: '✹', color: '#ff4d6d', desc: '暴击率 +8%',
      apply(p) {
        const before = p.crit || 0;
        p.crit = Math.min(0.75, before + 0.08);
        return { crit: p.crit - before };
      },
      remove(p, data) { p.crit = Math.max(0, (p.crit || 0) - data.crit); }
    },
    {
      id: 'xp', name: '汲取', icon: '✧', color: '#b6ffda', desc: '经验获取 +20%',
      apply(p) { p.xpGain = (p.xpGain || 1) * 1.2; return { xpGain: 1.2 }; },
      remove(p, data) { p.xpGain = (p.xpGain || 1) / data.xpGain; }
    },
    {
      id: 'magnet', name: '磁力', icon: '◎', color: '#42f5ff', desc: '拾取范围 +40%',
      apply(p) { p.pickup *= 1.4; return { pickup: 1.4 }; },
      remove(p, data) { p.pickup /= data.pickup; }
    },
    {
      id: 'armor', name: '护甲', icon: '⬢', color: '#9fb4ff', desc: '减伤 +8%',
      apply(p) {
        const before = p.armor || 0;
        p.armor = Math.min(0.6, before + 0.08);
        return { armor: p.armor - before };
      },
      remove(p, data) { p.armor = Math.max(0, (p.armor || 0) - data.armor); }
    }
  ];

  const AFFIXES = [
    { id: 'swift', name: '疾风', color: '#5cffc4', desc: '敌人移速 +15%，经验获取 +20%', enemySpeed: 1.15, xpGain: 1.2 },
    { id: 'tough', name: '铁壁', color: '#9fb4ff', desc: '敌人血量 +20%，经验获取 +20%', enemyHp: 1.2, xpGain: 1.2 },
    { id: 'fury', name: '狂怒', color: '#ff7a66', desc: '敌人伤害 +15%，玩家伤害 +15%', enemyDamage: 1.15, playerDamage: 1.15 },
    { id: 'glass', name: '玻璃大炮', color: '#ff5ea8', desc: '玩家最大生命 -20，伤害 +25%', playerMaxHp: -20, playerDamage: 1.25 },
    { id: 'harvest', name: '丰收', color: '#ffd166', desc: '经验获取 +35%，敌人血量 +10%', xpGain: 1.35, enemyHp: 1.1 },
    { id: 'swarm', name: '虫潮', color: '#b6ffda', desc: '敌人移速 +10%，玩家伤害 +10%，经验获取 +15%', enemySpeed: 1.1, playerDamage: 1.1, xpGain: 1.15 }
  ];

  const ELITES = [
    { id: 'swift', name: '迅捷', color: COLORS.yellow, desc: '速度 +34%，生命 +25%，经验 ×1.5' },
    { id: 'armored', name: '铁甲', color: '#9fb4ff', desc: '护甲 +30 个百分点（上限 70%），生命 +40%，经验 ×1.6' },
    { id: 'giant', name: '巨型', color: COLORS.orange, desc: '半径 +24%，生命 +65%，碰撞伤害 +20%，速度 -8%，经验 ×1.8' }
  ];

  const EVOLUTIONS = [
    {
      id: 'blizzard',
      name: '暴风雪',
      icon: '❄',
      color: '#7be4ff',
      need: { frost: 2, nova: 1 },
      desc: '新星范围与伤害 +25%，并让命中的敌人减速 50%（2 秒）'
    },
    {
      id: 'fan',
      name: '扇形弹幕',
      icon: '✳',
      color: '#ff9de2',
      need: { multi: 1, spread: 1 },
      desc: '额外追加一对 80% 伤害的散射子弹'
    },
    {
      id: 'ricochet',
      name: '弹射流',
      icon: '↺',
      color: '#5cffc4',
      need: { pierce: 1, bounce: 1 },
      desc: '立即获得 +1 穿透、+1 回弹'
    },
    {
      id: 'shieldburst',
      name: '盾爆',
      icon: '◈',
      color: '#42f5ff',
      need: { shield: 1, explode: 1 },
      desc: '护盾抵挡伤害时炸开，对周围造成伤害并回复 5 生命'
    },
    {
      id: 'bloodloop',
      name: '嗜血回路',
      icon: '♻',
      color: '#63ff8b',
      need: { lifesteal: 1, bio: 1 },
      desc: '每次击杀额外回复 1% 最大生命'
    }
  ];

  const BOSS_KINDS = [
    { id: 'ring', name: '环形', color: COLORS.pink, desc: '环形弹幕 + 冲撞，标准 Boss' },
    { id: 'summoner', name: '召唤', color: COLORS.green, desc: '定期召唤小怪，弹幕更少' },
    { id: 'fan', name: '扇射', color: COLORS.yellow, desc: '朝玩家发射扇形弹幕' },
    { id: 'armored', name: '装甲', color: COLORS.violet, desc: '高护甲，弹幕更慢但更耐打' }
  ];

  const ENEMY_TYPES = {
    chaser: { r: 11, hp: 18, speed: 72, contact: 10, xp: 1, color: '#ff3d8b' },
    charger: { r: 13, hp: 42, speed: 48, contact: 16, xp: 2, color: '#ffd166' },
    shooter: { r: 12, hp: 30, speed: 44, contact: 10, xp: 2, color: '#ff9d4d' },
    spawnling: { r: 7, hp: 10, speed: 96, contact: 6, xp: 1, color: '#b6ffda' },
    splitter: { r: 14, hp: 38, speed: 54, contact: 12, xp: 2, color: '#5cffc4' },
    bomber: { r: 13, hp: 30, speed: 86, contact: 10, xp: 2, color: '#ff7a45' },
    tank: { r: 18, hp: 120, speed: 38, contact: 18, xp: 5, color: '#a78bfa', armor: 0.25 }
  };

  const ENEMY_GUIDES = {
    chaser: { name: '追兵', desc: '直接追向玩家，最常见的持续压力。' },
    charger: { name: '冲撞者', desc: '靠近后蓄力，再直线冲撞；蓄力时显示黄色虚线。' },
    shooter: { name: '射手', desc: '保持距离，横向走位并射击；优先处理。' },
    spawnling: { name: '小怪', desc: '分裂体死亡后产生，速度快、血量低。' },
    splitter: { name: '分裂体', desc: '死亡后分裂成 2 只小怪，防止被包夹。' },
    bomber: { name: '爆裂者', desc: '贴近后点燃引线，约 0.75 秒后爆炸；看到橙色警示圈拉开。' },
    tank: { name: '重甲', desc: '高生命、带 25% 护甲，缓慢逼近。' }
  };

  const ITEM_GUIDES = {
    heal: '回复 max(25, 最大生命 × 30%)',
    rapid: '8 秒内射击间隔减半',
    magnet: '吸走场上全部经验，受“汲取”加成',
    bomb: '对全部敌人和 Boss 造成 90 + 等级 × 3 伤害，并清空敌方弹幕'
  };

  const CHARACTERS = [
    {
      id: 'nova',
      name: '新星',
      tag: '均衡',
      passive: '星爆',
      desc: '标准属性，初始暴击率 10%；开局自带 1 级新星冲击波，适合熟悉节奏。',
      color: '#42f5ff',
      shape: 'nova',
      mods: { crit: 0.10 },
      startingUpgrades: { nova: 1 }
    },
    {
      id: 'ranger',
      name: '游侠',
      tag: '机动',
      passive: '疾影',
      desc: '移速 +12%，闪避冷却 -0.8 秒；闪避后 2 秒射速 +25%、移速 +15%；初始暴击率 12%，生命 -10。',
      color: '#62ff9b',
      shape: 'ranger',
      mods: { speedMul: 1.12, dashCooldown: 2.4, maxHpFlat: -10, crit: 0.12 }
    },
    {
      id: 'bulwark',
      name: '铁卫',
      tag: '承伤',
      passive: '壁垒',
      desc: '最大生命 +35，护甲 +10%，开局自带 1 级护盾；移速 -6%，初始暴击率 8%。',
      color: '#ffd166',
      shape: 'bulwark',
      mods: { maxHpFlat: 35, armor: 0.10, speedMul: 0.94, crit: 0.08 },
      startingUpgrades: { shield: 1 }
    },
    {
      id: 'gunner',
      name: '炮手',
      tag: '火力',
      passive: '重炮',
      desc: '伤害 +18%，子弹体积 +15%，开局自带 1 级爆裂；射击间隔 +8%，初始暴击率 12%。',
      color: '#ff7a45',
      shape: 'gunner',
      mods: { damageMul: 1.18, bulletSizeMul: 1.15, fireIntervalMul: 1.08, crit: 0.12 },
      startingUpgrades: { explode: 1 }
    }
  ];
  const CHARACTER_MAP = Object.fromEntries(CHARACTERS.map((character) => [character.id, character]));

  const WEAPONS = [
    {
      id: 'pulse',
      name: '脉冲枪',
      tag: '均衡',
      passive: '稳定弹道',
      desc: '标准射速与伤害，没有额外偏向。',
      color: '#42f5ff',
      icon: 'pulse',
      mods: {}
    },
    {
      id: 'rapid',
      name: '速射弩',
      tag: '连射',
      passive: '高频射击',
      desc: '射击间隔 -18%，单发伤害 -8%；子弹体积 -10%。',
      color: '#62ff9b',
      icon: 'rapid',
      mods: { fireIntervalMul: 0.82, damageMul: 0.92, bulletSizeMul: 0.90 }
    },
    {
      id: 'scatter',
      name: '破片霰弹',
      tag: '近战',
      passive: '侧向弹片',
      desc: '额外发射两枚 65% 伤害的侧向弹；主弹伤害 -45%，射击间隔 +10%。',
      color: '#ffd166',
      icon: 'scatter',
      mods: { spread: 1, damageMul: 0.55, fireIntervalMul: 1.10 }
    },
    {
      id: 'heavy',
      name: '重炮',
      tag: '重击',
      passive: '大质量弹',
      desc: '伤害 +22%，子弹体积 +30%，射击间隔 +15%。',
      color: '#ff7a45',
      icon: 'heavy',
      mods: { damageMul: 1.22, bulletSizeMul: 1.30, fireIntervalMul: 1.15 }
    }
  ];
  const WEAPON_MAP = Object.fromEntries(WEAPONS.map((weapon) => [weapon.id, weapon]));

  const $ = (id) => document.getElementById(id);
  const canvas = $('game');
  const ctx = canvas.getContext('2d');

  const el = {
    app: $('app'),
    hud: $('hud'),
    pauseBtn: $('pauseBtn'),
    muteBtn: $('muteBtn'),
    hpFill: $('hpFill'),
    hpText: $('hpText'),
    timeText: $('timeText'),
    scoreText: $('scoreText'),
    levelText: $('levelText'),
    xpFill: $('xpFill'),
    bossBar: $('bossBar'),
    bossPhase: $('bossPhase'),
    bossFill: $('bossFill'),
    buffText: $('buffText'),
    home: $('home'),
    homeMuteBtn: $('homeMuteBtn'),
    dateLabel: $('dateLabel'),
    homeToday: $('homeToday'),
    homeEndless: $('homeEndless'),
    homeStreak: $('homeStreak'),
    startBtn: $('startBtn'),
    modeDailyBtn: $('modeDailyBtn'),
    modeWeeklyBtn: $('modeWeeklyBtn'),
    modeEndlessBtn: $('modeEndlessBtn'),
    modeTitle: $('modeTitle'),
    modeBadge: $('modeBadge'),
    modeDesc: $('modeDesc'),
    modeAffix: $('modeAffix'),
    modeBestLabel: $('modeBestLabel'),
    modeBest: $('modeBest'),
    homeWeekly: $('homeWeekly'),
    homeCodexBtn: $('homeCodexBtn'),
    characterBtn: $('characterBtn'),
    characterChipIcon: $('characterChipIcon'),
    characterChipName: $('characterChipName'),
    weaponChipName: $('weaponChipName'),
    characters: $('characters'),
    characterList: $('characterList'),
    weaponList: $('weaponList'),
    loadoutCharactersTab: $('loadoutCharactersTab'),
    loadoutWeaponsTab: $('loadoutWeaponsTab'),
    closeCharactersBtn: $('closeCharactersBtn'),
    charactersCloseBtn: $('charactersCloseBtn'),
    pauseStats: $('pauseStats'),
    pauseSkills: $('pauseSkills'),
    pauseSkillCount: $('pauseSkillCount'),
    pauseCodexBtn: $('pauseCodexBtn'),
    dashBtn: $('dashBtn'),
    dashCdText: $('dashCdText'),
    codex: $('codex'),
    closeCodexBtn: $('closeCodexBtn'),
    codexCloseBtn: $('codexCloseBtn'),
    codexTabs: $('codexTabs'),
    codexBody: $('codexBody'),
    helpCodexBtn: $('helpCodexBtn'),
    controlModeBtn: $('controlModeBtn'),
    leaderboardBtn: $('leaderboardBtn'),
    helpBtn: $('helpBtn'),
    controlBand: $('controlBand'),
    joystickZone: $('joystickZone'),
    joystickBase: $('joystickBase'),
    joystickKnob: $('joystickKnob'),
    upgrade: $('upgrade'),
    upgradeTitle: $('upgradeTitle'),
    upgradeSub: $('upgradeSub'),
    upgradeCards: $('upgradeCards'),
    pause: $('pause'),
    resumeBtn: $('resumeBtn'),
    restartPauseBtn: $('restartPauseBtn'),
    homePauseBtn: $('homePauseBtn'),
    help: $('help'),
    closeHelpBtn: $('closeHelpBtn'),
    leaderboard: $('leaderboard'),
    closeLeaderboardBtn: $('closeLeaderboardBtn'),
    lbCloseBtn: $('lbCloseBtn'),
    lbRefreshBtn: $('lbRefreshBtn'),
    lbDailyTab: $('lbDailyTab'),
    lbEndlessTab: $('lbEndlessTab'),
    lbWeeklyTab: $('lbWeeklyTab'),
    lbMeta: $('lbMeta'),
    lbList: $('lbList'),
    lbSelf: $('lbSelf'),
    result: $('result'),
    resultBadge: $('resultBadge'),
    resultTitle: $('resultTitle'),
    resultScore: $('resultScore'),
    newRecord: $('newRecord'),
    resultTime: $('resultTime'),
    resultKills: $('resultKills'),
    resultLevel: $('resultLevel'),
    resultBest: $('resultBest'),
    uploadName: $('uploadName'),
    uploadScoreBtn: $('uploadScoreBtn'),
    uploadStatus: $('uploadStatus'),
    resultLeaderboardBtn: $('resultLeaderboardBtn'),
    againBtn: $('againBtn'),
    shareBtn: $('shareBtn'),
    homeResultBtn: $('homeResultBtn'),
    toast: $('toast')
  };

  let W = LOGIC_W;
  let H = 800;
  let scale = 1;
  let DPR = 1;
  let game = null;
  let save = null;
  let acc = 0;
  let last = 0;
  let bgTime = 0;
  let runSerial = 0;
  let lastHomeDate = '';
  let toastTimer = null;
  let leaderboardMode = 'daily';
  let leaderboardRequest = 0;
  let uploadRequest = 0;
  let codexTab = 'upgrades';
  let uploadBusy = false;
  let homeMode = 'daily';
  let loadoutTab = 'characters';
  let audioCtx = null;
  let masterGain = null;
  const lastSfx = {};
  const stars = [];

  // ---------- small utilities ----------

  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  }

  function fmtNum(n) {
    return Math.round(Number(n) || 0).toLocaleString('zh-CN');
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
    ));
  }

  function colorWithAlpha(hex, alpha) {
    const raw = String(hex || '').replace('#', '');
    if (!/^[0-9a-f]{6}$/i.test(raw)) return hex;
    const num = parseInt(raw, 16);
    return `rgba(${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}, ${alpha})`;
  }

  function cleanNickname(value, fallback = '匿名玩家') {
    const cleaned = String(value || '')
      .replace(/[\u0000-\u001f\u007f]/g, '')
      .replace(/[<>]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    return Array.from(cleaned).slice(0, LEADERBOARD_NAME_MAX).join('') || fallback;
  }

  function dateKey(d = new Date()) {
    return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  }

  function parseDateKey(key) {
    return new Date(Number(key.slice(0, 4)), Number(key.slice(4, 6)) - 1, Number(key.slice(6, 8)));
  }

  function addDaysKey(key, n) {
    const d = parseDateKey(key);
    d.setDate(d.getDate() + n);
    return dateKey(d);
  }

  function dateLabel(key) {
    const d = parseDateKey(key);
    const wd = '日一二三四五六'[d.getDay()];
    return `${d.getMonth() + 1}月${d.getDate()}日 · 周${wd}`;
  }

  function dateLabelShort(key) {
    const d = parseDateKey(key);
    return `${d.getMonth() + 1}月${d.getDate()}日`;
  }

  function weekKey(d = new Date()) {
    const day = d.getDay() || 7;
    const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - (day - 1));
    return dateKey(monday);
  }

  function weekLabel(key) {
    return `${dateLabelShort(key)} - ${dateLabelShort(addDaysKey(key, 6))}`;
  }

  function pickAffixes(seed, count) {
    if (!count) return [];
    const rng = mulberry32(hashStr(`${seed}|affix`));
    const pool = AFFIXES.slice();
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const temp = pool[i];
      pool[i] = pool[j];
      pool[j] = temp;
    }
    return pool.slice(0, Math.min(count, pool.length));
  }

  function affixEffectsFor(list) {
    const effects = {
      enemySpeed: 1,
      enemyHp: 1,
      enemyDamage: 1,
      xpGain: 1,
      playerDamage: 1,
      playerMaxHp: 0
    };
    for (const affix of list || []) {
      if (affix.enemySpeed) effects.enemySpeed *= affix.enemySpeed;
      if (affix.enemyHp) effects.enemyHp *= affix.enemyHp;
      if (affix.enemyDamage) effects.enemyDamage *= affix.enemyDamage;
      if (affix.xpGain) effects.xpGain *= affix.xpGain;
      if (affix.playerDamage) effects.playerDamage *= affix.playerDamage;
      if (affix.playerMaxHp) effects.playerMaxHp += affix.playerMaxHp;
    }
    return effects;
  }

  function applyAffixEffectsToPlayer(p) {
    if (!p || !game || !game.affixEffects) return;
    const effects = game.affixEffects;
    p.damage *= effects.playerDamage || 1;
    p.xpGain = (p.xpGain || 1) * (effects.xpGain || 1);
    if (effects.playerMaxHp) {
      p.maxHp = Math.max(30, p.maxHp + effects.playerMaxHp);
      p.hp = p.maxHp;
    }
  }

  function hashStr(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(a) {
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function getUpgradeDef(id) {
    return UPGRADE_MAP[id] || null;
  }

  function levelCap() {
    return game && game.mode === 'endless' ? Infinity : MAX_LEVEL;
  }

  function xpToNext(level) {
    let need;
    if (level < XP_TO_NEXT.length) need = XP_TO_NEXT[level];
    else {
      const over = level - (XP_TO_NEXT.length - 1);
      need = Math.round(172 + over * 18 + (over * (over - 1)) / 2);
    }
    if (game && game.mode === 'endless') need = Math.max(1, Math.round(need * ENDLESS_XP_MULT));
    return need;
  }

  function threatLevelAt(t) {
    if (!Number.isFinite(t) || t < THREAT_START) return 0;
    return Math.floor((t - THREAT_START) / THREAT_STEP) + 1;
  }

  function enemyThreatDamage(baseDamage) {
    if (!game) return baseDamage;
    let mult = game.affixEffects && game.affixEffects.enemyDamage ? game.affixEffects.enemyDamage : 1;
    if (game.mode === 'endless') mult *= 1 + threatLevelAt(game.t) * 0.016;
    return baseDamage * mult;
  }

  // ---------- records ----------

  function loadSave() {
    const def = {
      best: 0,
      todayDate: '',
      todayBest: 0,
      lastPlayed: '',
      streak: 0,
      runs: 0,
      endlessBest: 0,
      endlessRuns: 0,
      weeklyBest: 0,
      weeklyKey: '',
      weeklyRuns: 0,
      playerId: '',
      playerName: '',
      characterId: 'nova',
      weaponId: 'pulse',
      settings: { muted: false, controlMode: '' }
    };
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return def;
      const parsed = JSON.parse(raw);
      return {
        ...def,
        ...parsed,
        settings: { ...def.settings, ...(parsed.settings || {}) }
      };
    } catch (err) {
      return def;
    }
  }

  function persist() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(save));
    } catch (err) {
      // Local storage can be unavailable in private mode. The game still runs.
    }
  }

  function currentCharacter() {
    const id = save && save.characterId;
    return CHARACTER_MAP[id] || CHARACTERS[0];
  }

  function applyCharacterToPlayer(p) {
    if (!p) return;
    const character = currentCharacter();
    const mods = character.mods || {};
    p.character = character.id;
    p.characterName = character.name;
    p.characterColor = character.color;
    p.characterShape = character.shape;
    p.dashCooldown = DASH_COOLDOWN;
    if (mods.maxHpFlat) p.maxHp = Math.max(1, p.maxHp + mods.maxHpFlat);
    if (mods.speedMul) p.speed *= mods.speedMul;
    if (mods.damageMul) p.damage *= mods.damageMul;
    if (mods.fireIntervalMul) p.fireInterval *= mods.fireIntervalMul;
    if (mods.armor) p.armor = Math.min(0.48, (p.armor || 0) + mods.armor);
    if (mods.bulletSizeMul) p.bulletSize *= mods.bulletSizeMul;
    if (mods.dashCooldown) p.dashCooldown = mods.dashCooldown;
    if (mods.crit) p.crit = Math.min(0.75, (p.crit || 0) + mods.crit);
    p.hp = p.maxHp;
  }

  function currentWeapon() {
    const id = save && save.weaponId;
    return WEAPON_MAP[id] || WEAPONS[0];
  }

  function applyWeaponToPlayer(p) {
    if (!p) return;
    const weapon = currentWeapon();
    const mods = weapon.mods || {};
    p.weapon = weapon.id;
    p.weaponName = weapon.name;
    p.weaponColor = weapon.color;
    if (mods.damageMul) p.damage *= mods.damageMul;
    if (mods.fireIntervalMul) p.fireInterval *= mods.fireIntervalMul;
    if (mods.bulletSizeMul) p.bulletSize *= mods.bulletSizeMul;
    if (mods.spread) p.spread = Math.min(2, (p.spread || 0) + mods.spread);
  }

  function effectiveStreak(today) {
    if (!save.lastPlayed) return 0;
    if (save.lastPlayed === today || save.lastPlayed === addDaysKey(today, -1)) {
      return save.streak || 0;
    }
    return 0;
  }

  function ensurePlayerIdentity() {
    if (!save) return;
    let changed = false;
    if (!save.playerId) {
      if (window.crypto && typeof window.crypto.randomUUID === 'function') {
        save.playerId = window.crypto.randomUUID();
      } else {
        save.playerId = `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      }
      changed = true;
    }
    if (!save.playerName) {
      const suffix = String(save.playerId).replace(/[^a-zA-Z0-9]/g, '').slice(-4).toUpperCase() || '0000';
      save.playerName = `玩家${suffix}`;
      changed = true;
    }
    if (changed) persist();
  }

  // ---------- audio (all sounds are synthesized) ----------

  function ensureAudio() {
    try {
      if (!audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        audioCtx = new AC();
        masterGain = audioCtx.createGain();
        masterGain.gain.value = save && save.settings && save.settings.muted ? 0 : 0.58;
        masterGain.connect(audioCtx.destination);
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
    } catch (err) {
      audioCtx = null;
      masterGain = null;
    }
  }

  function tone(freq, dur, type, vol, freq2, delay) {
    if (!audioCtx || !masterGain || !save || save.settings.muted) return;
    try {
      const t0 = audioCtx.currentTime + (delay || 0);
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(Math.max(1, freq), t0);
      if (freq2) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(1, freq2), t0 + dur);
      }
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0001, vol), t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(t0);
      osc.stop(t0 + dur + 0.04);
    } catch (err) {
      // Audio failure must never break gameplay.
    }
  }

  function sfx(name) {
    if (!audioCtx || !save || save.settings.muted) return;
    const now = audioCtx.currentTime;
    if (lastSfx[name] && now - lastSfx[name] < 0.035) return;
    lastSfx[name] = now;

    switch (name) {
      case 'shoot':
        tone(760, 0.05, 'square', 0.012, 360);
        break;
      case 'hit':
        tone(190, 0.035, 'triangle', 0.022, 105);
        break;
      case 'kill':
        tone(520, 0.09, 'triangle', 0.032, 900);
        break;
      case 'hurt':
        tone(120, 0.2, 'sawtooth', 0.055, 48);
        break;
      case 'level':
        [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.13, 'sine', 0.042, null, i * 0.065));
        break;
      case 'pick':
        tone(880, 0.07, 'sine', 0.038, 1320);
        break;
      case 'start':
        [392, 523, 659, 784].forEach((f, i) => tone(f, 0.12, 'triangle', 0.04, null, i * 0.06));
        break;
      case 'click':
        tone(640, 0.035, 'sine', 0.022, 760);
        break;
      case 'boss':
        tone(85, 0.55, 'sawtooth', 0.06, 220);
        tone(170, 0.5, 'square', 0.018, 85, 0.1);
        break;
      case 'charge':
        tone(155, 0.32, 'sawtooth', 0.038, 55);
        break;
      case 'shield':
        tone(980, 0.14, 'triangle', 0.04, 1620);
        break;
      case 'dash':
        tone(420, 0.12, 'triangle', 0.03, 860);
        break;
      case 'bomb':
        tone(76, 0.3, 'sawtooth', 0.06, 34);
        break;
      case 'nova':
        tone(68, 0.38, 'sine', 0.07, 155);
        tone(1040, 0.08, 'triangle', 0.028, 520, 0.03);
        break;
      case 'bossDie':
        tone(80, 0.65, 'sawtooth', 0.075, 28);
        [330, 440, 660, 880].forEach((f, i) => tone(f, 0.2, 'triangle', 0.045, null, 0.12 + i * 0.08));
        break;
      case 'win':
        [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.18, 'sine', 0.045, null, i * 0.09));
        break;
      case 'dead':
        tone(220, 0.55, 'sawtooth', 0.06, 35);
        break;
      case 'time':
        tone(260, 0.36, 'triangle', 0.04, 140);
        break;
      default:
        break;
    }
  }

  function updateMuteUI() {
    const muted = !!(save && save.settings && save.settings.muted);
    [el.homeMuteBtn, el.muteBtn].forEach((btn) => {
      if (!btn) return;
      btn.classList.toggle('off', muted);
      btn.setAttribute('aria-label', muted ? '开启音效' : '关闭音效');
    });
  }

  function toggleMute() {
    ensureAudio();
    save.settings.muted = !save.settings.muted;
    if (masterGain) {
      masterGain.gain.value = save.settings.muted ? 0 : 0.58;
    }
    persist();
    updateMuteUI();
    if (!save.settings.muted) sfx('click');
  }

  // ---------- game state ----------

  function createGameState() {
    return {
      state: 'home',
      runId: 0,
      mode: 'daily',
      runDateKey: dateKey(),
      seedKey: dateKey(),
      spawns: [],
      spawnIdx: 0,
      scheduleUntil: 120,
      t: 0,
      kills: 0,
      level: 1,
      xp: 0,
      pending: 0,
      upgrades: {},
      evolutions: {},
      endlessBuff: null,
      endlessBuffT: 0,
      endlessBuffData: null,
      affixes: [],
      affixEffects: affixEffectsFor([]),
      weekKey: '',
      bonus: 0,
      player: null,
      enemies: [],
      boss: null,
      nextBossAt: BOSS_AT,
      bossKills: 0,
      bullets: [],
      enemyBullets: [],
      gems: [],
      items: [],
      particles: [],
      damageTexts: [],
      shockwaves: [],
      enemyIdCounter: 0,
      joystick: { active: false, pointerId: null, ox: 0, oy: 0, dx: 0, dy: 0, mag: 0, nx: 0, ny: 0, band: false },
      keys: {},
      aimAngle: -Math.PI / 2,
      flash: 0,
      shake: 0,
      result: null,
      upgradeOptions: [],
      upgradeOfferLevel: 0
    };
  }

  function newPlayer() {
    const top = Math.min(96, H * 0.3);
    const y = Math.max(top + 30, Math.min(H * 0.62, H - 80));
    return {
      x: W / 2,
      y,
      r: 11,
      hp: 100,
      maxHp: 100,
      speed: PLAYER_BASE_SPEED,
      damage: 14,
      character: 'nova',
      characterName: '新星',
      characterColor: COLORS.cyan,
      characterShape: 'nova',
      weapon: 'pulse',
      weaponName: '脉冲枪',
      weaponColor: COLORS.cyan,
      dashCooldown: DASH_COOLDOWN,
      fireInterval: 0.42,
      fireCd: 0,
      multishot: 1,
      pierce: 0,
      crit: 0,
      pickup: 120,
      regen: 0,
      nova: 0,
      novaCd: 0,
      dashCd: 0,
      dashT: 0,
      dashVx: 0,
      dashVy: 0,
      lastMoveX: 0,
      lastMoveY: -1,
      frost: 0,
      lifesteal: 0,
      bounce: 0,
      homing: 0,
      shield: 0,
      shieldMax: 0,
      shieldCd: 0,
      shieldRecharge: 14,
      explode: 0,
      armor: 0,
      critMul: 2,
      xpGain: 1,
      bulletSize: 1,
      spread: 0,
      armorPen: 0,
      thorns: 0,
      recycle: 0,
      execute: 0,
      chain: 0,
      echo: 0,
      echoKills: 0,
      rangerT: 0,
      loot: 0,
      rapidT: 0,
      invuln: 0,
      trail: [],
      dead: false
    };
  }

  function computeScore(bossBonus) {
    if (!game) return 0;
    return game.kills * 10 + Math.floor(game.t) * 5 + game.level * 100 + game.bonus + (bossBonus || 0);
  }

  function randomEdge(rng) {
    const side = Math.floor(rng() * 4);
    if (side === 0) return { nx: -0.045, ny: 0.08 + rng() * 0.88 };
    if (side === 1) return { nx: 1.045, ny: 0.08 + rng() * 0.88 };
    if (side === 2) return { nx: 0.06 + rng() * 0.88, ny: -0.045 };
    return { nx: 0.06 + rng() * 0.88, ny: 1.045 };
  }

  function buildSchedule(seed) {
    const rng = mulberry32(hashStr(`${seed}|schedule-v1`));
    const list = [];
    const waves = [
      { from: 1.6, to: 40, interval: 1.35, types: ['chaser'], burst: 0 },
      {
        from: 40,
        to: 80,
        interval: 1.05,
        types: ['chaser', 'chaser', 'chaser', 'charger', 'charger', 'splitter'],
        burst: 0.06
      },
      {
        from: 80,
        to: 120,
        interval: 0.92,
        types: [
          'chaser', 'chaser', 'chaser',
          'shooter', 'shooter',
          'charger', 'charger',
          'splitter', 'splitter',
          'bomber', 'bomber',
          'tank'
        ],
        burst: 0.16
      }
    ];

    for (const wave of waves) {
      let t = wave.from;
      while (t < wave.to) {
        const kind = wave.types[Math.floor(rng() * wave.types.length)];
        const count = rng() < wave.burst ? 2 : 1;
        for (let i = 0; i < count; i++) {
          const pos = randomEdge(rng);
          list.push({ t, kind, nx: pos.nx, ny: pos.ny });
        }
        t += wave.interval * (0.86 + rng() * 0.28);
      }
    }

    list.sort((a, b) => a.t - b.t);
    return list;
  }

  function weightedKind(rng, entries) {
    let total = 0;
    for (const entry of entries) total += entry[1];
    let roll = rng() * total;
    for (const entry of entries) {
      roll -= entry[1];
      if (roll <= 0) return entry[0];
    }
    return entries[entries.length - 1][0];
  }

  function endlessKind(t, rng) {
    if (t < 40) return 'chaser';
    if (t < 80) return rng() < 0.75 ? 'chaser' : 'charger';
    if (t < 120) {
      return weightedKind(rng, [['chaser', 55], ['charger', 25], ['shooter', 20]]);
    }
    if (t < 200) {
      return weightedKind(rng, [
        ['chaser', 36],
        ['charger', 20],
        ['shooter', 20],
        ['splitter', 14],
        ['bomber', 10]
      ]);
    }
    if (t >= 720) {
      return weightedKind(rng, [
        ['chaser', 22],
        ['charger', 18],
        ['shooter', 20],
        ['splitter', 12],
        ['bomber', 15],
        ['tank', 13]
      ]);
    }
    if (t >= 360) {
      return weightedKind(rng, [
        ['chaser', 26],
        ['charger', 19],
        ['shooter', 19],
        ['splitter', 14],
        ['bomber', 12],
        ['tank', 10]
      ]);
    }
    return weightedKind(rng, [
      ['chaser', 30],
      ['charger', 18],
      ['shooter', 18],
      ['splitter', 14],
      ['bomber', 12],
      ['tank', 8]
    ]);
  }

  function buildEndlessSchedule(seed, from, to) {
    const rng = mulberry32(hashStr(`${seed}|endless|${from}`));
    const list = [];
    let t = Math.max(from, 1.2);
    while (t < to) {
      const kind = endlessKind(t, rng);
      const threat = threatLevelAt(t);
      const baseInterval = Math.max(0.55, 1.25 - t * 0.0011);
      const intensity = 1 + threat * 0.045;
      const burstChance = Math.min(0.55, 0.04 + Math.min(0.22, t / 1800) + threat * 0.008);
      const burst = rng() < burstChance;
      let count = burst ? 2 : 1;
      if (threat >= 14 && rng() < Math.min(0.15, (threat - 13) * 0.020)) count += 1;
      for (let i = 0; i < count; i++) {
        const pos = randomEdge(rng);
        list.push({ t, kind, nx: pos.nx, ny: pos.ny });
      }
      t += Math.max(0.36, baseInterval / intensity) * (0.86 + rng() * 0.28);
    }
    list.sort((a, b) => a.t - b.t);
    return list;
  }

  function rollUpgradeOptions(level) {
    const rng = mulberry32(hashStr(`${game.seedKey}|upgrade|${level}`));
    const pool = UPGRADES.filter((u) => (game.upgrades[u.id] || 0) < u.max && (!u.endlessOnly || game.mode === 'endless'));
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = pool[i];
      pool[i] = pool[j];
      pool[j] = tmp;
    }
    const ids = pool.slice(0, 4).map((u) => u.id);
    for (const f of FALLBACKS) {
      if (ids.length < 4) ids.push(f.id);
    }
    return ids;
  }

  function applyUpgradeEffect(p, id) {
    if (!p) return;
    switch (id) {
      case 'damage':
        p.damage *= 1.25;
        break;
      case 'rate':
        p.fireInterval = Math.max(0.11, p.fireInterval * 0.85);
        break;
      case 'multi':
        p.multishot = Math.min(3, p.multishot + 1);
        break;
      case 'pierce':
        p.pierce = Math.min(2, p.pierce + 1);
        break;
      case 'crit':
        p.crit = Math.min(0.75, p.crit + 0.1);
        break;
      case 'vitality':
        p.maxHp += 25;
        p.hp = Math.min(p.maxHp, p.hp + 25);
        break;
      case 'speed':
        p.speed *= 1.1;
        break;
      case 'magnet':
        p.pickup *= 1.35;
        break;
      case 'regen':
        p.regen += 0.6;
        break;
      case 'nova':
        p.nova = Math.min(2, p.nova + 1);
        if (p.nova === 1) p.novaCd = 6;
        else p.novaCd = Math.min(p.novaCd || 6, 4);
        break;
      case 'frost':
        p.frost += 1;
        break;
      case 'lifesteal':
        p.lifesteal += 1;
        break;
      case 'bounce':
        p.bounce += 1;
        break;
      case 'homing':
        p.homing += 1;
        break;
      case 'shield':
        p.shieldMax += 1;
        p.shield = Math.min(p.shieldMax, p.shield + 1);
        p.shieldRecharge = Math.max(9, 14 - (p.shieldMax - 1) * 3);
        p.shieldCd = p.shieldRecharge;
        break;
      case 'explode':
        p.explode += 1;
        break;
      case 'armor':
        p.armor = Math.min(0.48, (p.armor || 0) + 0.08);
        break;
      case 'critdmg':
        p.critMul = Math.min(6, (p.critMul || 2) + 0.5);
        break;
      case 'xpGain':
        p.xpGain = Math.min(4, (p.xpGain || 1) + 0.2);
        break;
      case 'giant':
        p.bulletSize = Math.min(2, (p.bulletSize || 1) + 0.25);
        p.damage *= 1.08;
        break;
      case 'spread':
        p.spread = Math.min(2, (p.spread || 0) + 1);
        break;
      case 'armorPen':
        p.armorPen = Math.min(0.5, (p.armorPen || 0) + 0.25);
        break;
      case 'thorns':
        p.thorns = (p.thorns || 0) + 1;
        break;
      case 'recycle':
        p.recycle = Math.min(0.36, (p.recycle || 0) + 0.12);
        break;
      case 'execute':
        p.execute = Math.min(0.45, (p.execute || 0) + 0.15);
        break;
      case 'luck':
        p.loot = (p.loot || 0) + 0.2;
        p.xpGain = (p.xpGain || 1) * 1.1;
        break;
      case 'chain':
        p.chain = (p.chain || 0) + 1;
        break;
      case 'loot':
        p.loot = (p.loot || 0) + 0.4;
        p.pickup *= 1.15;
        break;
      case 'overclock':
        p.damage *= 1.05;
        p.fireInterval = Math.max(0.07, p.fireInterval * 0.98);
        break;
      case 'bio':
        p.maxHp += 8;
        p.hp = Math.min(p.maxHp, p.hp + 8);
        p.regen = (p.regen || 0) + 0.1;
        break;
      case 'echo':
        p.echo = (p.echo || 0) + 1;
        break;
      case 'resonance':
        p.crit = Math.min(0.75, (p.crit || 0) + 0.03);
        p.critMul = (p.critMul || 2) + 0.2;
        break;
      case 'heal':
        p.hp = Math.min(p.maxHp, p.hp + 40);
        break;
      case 'healSmall':
        p.hp = Math.min(p.maxHp, p.hp + 20);
        break;
      case 'bonus':
        game.bonus += 300;
        break;
      case 'bonusSmall':
        game.bonus += 150;
        break;
      default:
        break;
    }
  }

  function applyUpgrade(id) {
    const p = game.player;
    if (!p) return;
    applyUpgradeEffect(p, id);
    checkEvolutions();
  }

  function previewUpgrade(id) {
    if (!game || !game.player) return [];
    if (id === 'bonus' || id === 'bonusSmall') {
      const gain = id === 'bonus' ? 300 : 150;
      return [`分数 ${fmtNum(computeScore(0))} → ${fmtNum(computeScore(0) + gain)}`];
    }
    const p = game.player;
    const fields = UPGRADE_PREVIEW_FIELDS[id];
    if (!fields) return [];
    const copy = JSON.parse(JSON.stringify(p));
    applyUpgradeEffect(copy, id);
    return fields.map(([label, getter]) => `${label} ${getter(p)} → ${getter(copy)}`);
  }

  function currentUpgradeEffect(id) {
    if (!game || !game.player) return '';
    const fields = UPGRADE_PREVIEW_FIELDS[id];
    if (!fields) return (getUpgradeDef(id) && getUpgradeDef(id).desc) || '';
    return fields.map(([label, getter]) => `${label} ${getter(game.player)}`).join(' · ');
  }

  function applyEndlessBuff(id, silent) {
    if (!game || !game.player) return;
    const def = ENDLESS_BUFFS.find((buff) => buff.id === id);
    if (!def) return;
    if (game.endlessBuff && game.endlessBuffData) {
      const old = ENDLESS_BUFFS.find((buff) => buff.id === game.endlessBuff);
      if (old && old.remove) old.remove(game.player, game.endlessBuffData);
    }
    game.endlessBuff = id;
    game.endlessBuffData = def.apply(game.player) || {};
    game.endlessBuffT = ENDLESS_BUFF_INTERVAL;
    if (!silent) {
      toast(`星域祝福：${def.name} · ${def.desc}`);
      sfx('pick');
    }
  }

  function rotateEndlessBuff() {
    if (!game || !game.player) return;
    const pool = ENDLESS_BUFFS.filter((buff) => buff.id !== game.endlessBuff);
    const next = pool[Math.floor(Math.random() * pool.length)];
    if (next) applyEndlessBuff(next.id, false);
  }

  function clearEndlessBuff() {
    if (!game) return;
    if (game.endlessBuff && game.endlessBuffData) {
      const old = ENDLESS_BUFFS.find((buff) => buff.id === game.endlessBuff);
      if (old && old.remove) old.remove(game.player, game.endlessBuffData);
    }
    game.endlessBuff = null;
    game.endlessBuffData = null;
    game.endlessBuffT = 0;
  }

  function checkEvolutions() {
    if (!game || !game.player) return;
    const p = game.player;
    const unlocked = [];
    for (const evolution of EVOLUTIONS) {
      if (game.evolutions[evolution.id]) continue;
      const ready = Object.entries(evolution.need)
        .every(([id, level]) => (game.upgrades[id] || 0) >= level);
      if (!ready) continue;
      game.evolutions[evolution.id] = true;
      unlocked.push(evolution);
      if (evolution.id === 'ricochet') {
        p.pierce += 1;
        p.bounce += 1;
      }
    }
    if (!unlocked.length) return;
    game.shockwaves.push({
      x: p.x,
      y: p.y,
      r: 14,
      maxR: 190,
      life: 0.5,
      maxLife: 0.5,
      color: COLORS.yellow,
      width: 5
    });
    sfx('level');
    toast(`组合进化：${unlocked.map((item) => item.name).join(' / ')}`);
  }

  function updateHUD() {
    if (!game) return;
    const p = game.player;
    if (p) {
      el.hpFill.style.width = `${clamp((p.hp / p.maxHp) * 100, 0, 100)}%`;
      el.hpText.textContent = String(Math.ceil(Math.max(0, p.hp)));
    }
    el.timeText.textContent = fmtTime(game.t);
    el.scoreText.textContent = fmtNum(computeScore(0));
    el.levelText.textContent = `Lv ${game.level}`;

    const cap = levelCap();
    if (game.level >= cap) {
      el.xpFill.style.width = '100%';
    } else {
      const need = xpToNext(game.level) || 1;
      el.xpFill.style.width = `${clamp((game.xp / need) * 100, 0, 100)}%`;
    }

    if (el.buffText) {
      const badges = [];
      if (game.mode === 'endless') {
        const threat = threatLevelAt(game.t);
        if (threat > 0) badges.push(`威胁 Lv ${threat}`);
        const buff = ENDLESS_BUFFS.find((item) => item.id === game.endlessBuff);
        if (buff) badges.push(`${buff.name} ${Math.ceil(game.endlessBuffT)}s`);
      }
      if (p && p.rapidT > 0) badges.push(`超频 ${p.rapidT.toFixed(1)}s`);
      if (p && p.rangerT > 0) badges.push(`疾影 ${p.rangerT.toFixed(1)}s`);
      if (badges.length) {
        el.buffText.textContent = badges.join(' · ');
        el.buffText.classList.remove('hidden');
      } else {
        el.buffText.textContent = '';
        el.buffText.classList.add('hidden');
      }
    }

    if (el.dashBtn) {
      const showDash = game.state === 'playing' && p;
      el.dashBtn.classList.toggle('hidden', !showDash);
      if (showDash) {
        const cd = Math.max(0, p.dashCd || 0);
        const cooling = cd > 0.001;
        el.dashBtn.disabled = cooling;
        el.dashBtn.classList.toggle('is-cooling', cooling);
        el.dashCdText.textContent = cooling ? `${cd.toFixed(1)}s` : '就绪';
        el.dashBtn.setAttribute('aria-label', cooling ? `闪避冷却 ${cd.toFixed(1)} 秒` : '闪避');
      }
    }

    if (game.boss) {
      el.bossBar.classList.remove('hidden');
      el.bossFill.style.width = `${clamp((game.boss.hp / game.boss.maxHp) * 100, 0, 100)}%`;
      const phase = game.boss.phase2 ? 'PHASE 2' : 'PHASE 1';
      const kindName = game.boss.kindName || '环形';
      el.bossPhase.textContent = game.mode === 'endless'
        ? `#${(game.boss.tier || 0) + 1} · ${kindName} · ${phase}`
        : `${kindName} · ${phase}`;
    } else {
      el.bossBar.classList.add('hidden');
    }
  }

  // ---------- run lifecycle ----------

  function startRun(mode) {
    ensureAudio();
    const runMode = mode === 'endless' ? 'endless' : mode === 'weekly' ? 'weekly' : 'daily';
    game = createGameState();
    game.mode = runMode;
    game.runId = ++runSerial;
    game.state = 'playing';
    game.runDateKey = dateKey();
    game.weekKey = runMode === 'weekly' ? weekKey() : '';
    game.seedKey = runMode === 'daily'
      ? game.runDateKey
      : runMode === 'weekly'
        ? `weekly-${game.weekKey}`
        : `endless-${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
    game.spawns = runMode === 'endless'
      ? buildEndlessSchedule(game.seedKey, 0, ENDLESS_CHUNK)
      : buildSchedule(game.seedKey);
    game.scheduleUntil = runMode === 'endless' ? ENDLESS_CHUNK : 120;
    game.nextBossAt = BOSS_AT;
    game.bossKills = 0;
    game.affixes = runMode === 'daily'
      ? pickAffixes(`daily:${game.runDateKey}`, 1)
      : runMode === 'weekly'
        ? pickAffixes(`weekly:${game.weekKey}`, 2)
        : [];
    game.affixEffects = affixEffectsFor(game.affixes);
    syncControlBand();
    game.player = newPlayer();
    applyCharacterToPlayer(game.player);
    applyWeaponToPlayer(game.player);
    applyAffixEffectsToPlayer(game.player);
    const startingUpgrades = currentCharacter().startingUpgrades || {};
    for (const [id, level] of Object.entries(startingUpgrades)) {
      game.upgrades[id] = level;
      applyUpgradeEffect(game.player, id);
    }
    checkEvolutions();
    if (runMode === 'endless') {
      const firstBuff = ENDLESS_BUFFS[Math.floor(Math.random() * ENDLESS_BUFFS.length)];
      applyEndlessBuff(firstBuff.id, true);
    }
    game.t = 0;
    game.kills = 0;
    game.level = 1;
    game.xp = 0;
    game.pending = 0;
    game.bonus = 0;
    game.aimAngle = -Math.PI / 2;

    acc = 0;
    resetJoystick();
    el.home.classList.add('hidden');
    el.upgrade.classList.add('hidden');
    el.pause.classList.add('hidden');
    el.help.classList.add('hidden');
    el.characters.classList.add('hidden');
    el.codex.classList.add('hidden');
    el.result.classList.add('hidden');
    el.result.classList.remove('is-win');
    el.hud.classList.remove('hidden');
    el.bossBar.classList.add('hidden');
    el.toast.classList.remove('show');
    updateHUD();
    if (runMode === 'endless' && game.endlessBuff) {
      const buff = ENDLESS_BUFFS.find((item) => item.id === game.endlessBuff);
      if (buff) toast(`星域祝福：${buff.name} · ${buff.desc}`);
    }
    sfx('start');
  }

  function showHome() {
    game = createGameState();
    game.state = 'home';
    resetJoystick();
    el.home.classList.remove('hidden');
    el.hud.classList.add('hidden');
    el.upgrade.classList.add('hidden');
    el.pause.classList.add('hidden');
    el.help.classList.add('hidden');
    el.codex.classList.add('hidden');
    el.result.classList.add('hidden');
    el.result.classList.remove('is-win');
    if (el.dashBtn) el.dashBtn.classList.add('hidden');
    if (el.characters) el.characters.classList.add('hidden');
    syncControlBand();
    updateHomeUI();
  }

  function updateHomeUI() {
    if (!save) return;
    const today = dateKey();
    lastHomeDate = today;
    el.dateLabel.textContent = dateLabel(today);
    const todayBest = save.todayDate === today ? save.todayBest : 0;
    const wk = weekKey();
    const weeklyBest = save.weeklyKey === wk ? (save.weeklyBest || 0) : 0;
    const endlessBest = save.endlessBest || 0;
    el.homeToday.textContent = fmtNum(todayBest);
    el.homeWeekly.textContent = fmtNum(weeklyBest);
    el.homeEndless.textContent = fmtNum(endlessBest);
    el.homeStreak.textContent = String(effectiveStreak(today));
    const character = currentCharacter();
    const weapon = currentWeapon();
    if (el.characterChipName) el.characterChipName.textContent = character.name;
    if (el.weaponChipName) el.weaponChipName.textContent = weapon.name;
    if (el.characterChipIcon) {
      el.characterChipIcon.className = `character-icon ${character.shape}`;
      el.characterChipIcon.style.setProperty('--char-color', character.color);
    }
    if (el.characterBtn) el.characterBtn.setAttribute('aria-label', `选择角色和初始武器，当前 ${character.name}、${weapon.name}`);

    const modeButtons = {
      daily: el.modeDailyBtn,
      weekly: el.modeWeeklyBtn,
      endless: el.modeEndlessBtn
    };
    for (const [mode, button] of Object.entries(modeButtons)) {
      const active = mode === homeMode;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-selected', String(active));
    }

    const dailyAffix = pickAffixes(`daily:${today}`, 1)[0];
    const weekAffixes = pickAffixes(`weekly:${wk}`, 2);
    if (homeMode === 'weekly') {
      el.modeTitle.textContent = '每周挑战';
      el.modeBadge.textContent = '周一刷新';
      el.modeDesc.textContent = `本周 ${weekLabel(wk)} · 固定题面`;
      el.modeAffix.textContent = `本周词缀：${weekAffixes.map((affix) => `${affix.name}`).join(' + ')} · 详情见图鉴`;
      el.modeBestLabel.textContent = '本周最佳';
      el.modeBest.textContent = fmtNum(weeklyBest);
      el.startBtn.textContent = weeklyBest > 0 ? '再挑战一次' : '开始本周挑战';
    } else if (homeMode === 'endless') {
      el.modeTitle.textContent = '无尽模式';
      el.modeBadge.textContent = '无上限';
      el.modeDesc.textContent = '没有时间上限 · 等级不封顶';
      el.modeAffix.textContent = '4:00 后威胁升级 · 星域祝福每 90 秒轮换 · Boss 越打越强';
      el.modeBestLabel.textContent = '无尽最高';
      el.modeBest.textContent = fmtNum(endlessBest);
      el.startBtn.textContent = endlessBest > 0 ? '再玩一次' : '开始无尽模式';
    } else {
      el.modeTitle.textContent = '每日挑战';
      el.modeBadge.textContent = '3 分钟';
      el.modeDesc.textContent = '最多 3 分钟 · 2:00 出现 Boss';
      el.modeAffix.textContent = dailyAffix ? `今日词缀：${dailyAffix.name} · ${dailyAffix.desc}` : '';
      el.modeBestLabel.textContent = '今日最佳';
      el.modeBest.textContent = fmtNum(todayBest);
      el.startBtn.textContent = todayBest > 0 ? '再挑战一次' : '开始今日挑战';
    }
  }

  function renderCharacters() {
    if (!el.characterList) return;
    const selectedId = currentCharacter().id;
    el.characterList.innerHTML = CHARACTERS.map((character) => {
      const selected = character.id === selectedId;
      return `<button class="character-card${selected ? ' is-selected' : ''}" type="button" data-character="${escapeHtml(character.id)}" aria-pressed="${selected}">
        <span class="character-icon ${escapeHtml(character.shape)}" style="--char-color:${escapeHtml(character.color)}"></span>
        <span class="character-card-copy">
          <span class="character-card-head"><strong>${escapeHtml(character.name)}</strong><em>${escapeHtml(character.tag)}</em></span>
          <span class="character-card-passive">${escapeHtml(character.passive)}</span>
          <span class="character-card-desc">${escapeHtml(character.desc)}</span>
        </span>
        <span class="character-card-check">${selected ? '已选' : ''}</span>
      </button>`;
    }).join('');
  }

  function renderWeapons() {
    if (!el.weaponList) return;
    const selectedId = currentWeapon().id;
    el.weaponList.innerHTML = WEAPONS.map((weapon) => {
      const selected = weapon.id === selectedId;
      return `<button class="character-card weapon-card${selected ? ' is-selected' : ''}" type="button" data-weapon="${escapeHtml(weapon.id)}" aria-pressed="${selected}">
        <span class="weapon-icon ${escapeHtml(weapon.icon)}" style="--weapon-color:${escapeHtml(weapon.color)}"></span>
        <span class="character-card-copy">
          <span class="character-card-head"><strong>${escapeHtml(weapon.name)}</strong><em>${escapeHtml(weapon.tag)}</em></span>
          <span class="character-card-passive">${escapeHtml(weapon.passive)}</span>
          <span class="character-card-desc">${escapeHtml(weapon.desc)}</span>
        </span>
        <span class="character-card-check">${selected ? '已选' : ''}</span>
      </button>`;
    }).join('');
  }

  function setLoadoutTab(tab) {
    loadoutTab = tab === 'weapons' ? 'weapons' : 'characters';
    const showWeapons = loadoutTab === 'weapons';
    if (el.characterList) el.characterList.classList.toggle('hidden', showWeapons);
    if (el.weaponList) el.weaponList.classList.toggle('hidden', !showWeapons);
    if (el.loadoutCharactersTab) {
      el.loadoutCharactersTab.classList.toggle('is-active', !showWeapons);
      el.loadoutCharactersTab.setAttribute('aria-selected', String(!showWeapons));
    }
    if (el.loadoutWeaponsTab) {
      el.loadoutWeaponsTab.classList.toggle('is-active', showWeapons);
      el.loadoutWeaponsTab.setAttribute('aria-selected', String(showWeapons));
    }
  }

  function openCharacters() {
    if (!game || game.state !== 'home') return;
    renderCharacters();
    renderWeapons();
    setLoadoutTab(loadoutTab);
    el.characters.classList.remove('hidden');
    sfx('click');
  }

  function closeCharacters() {
    if (el.characters) el.characters.classList.add('hidden');
  }

  function selectCharacter(id) {
    if (!game || game.state !== 'home') return;
    const character = CHARACTER_MAP[id];
    if (!character) return;
    save.characterId = character.id;
    persist();
    updateHomeUI();
    renderCharacters();
    toast(`已选择角色：${character.name}`);
    sfx('click');
  }

  function selectWeapon(id) {
    if (!game || game.state !== 'home') return;
    const weapon = WEAPON_MAP[id];
    if (!weapon) return;
    save.weaponId = weapon.id;
    persist();
    updateHomeUI();
    renderWeapons();
    toast(`已选择初始武器：${weapon.name}`);
    sfx('click');
  }

  function setHomeMode(mode) {
    if (mode !== 'daily' && mode !== 'weekly' && mode !== 'endless') return;
    homeMode = mode;
    updateHomeUI();
  }

  function effectiveControlMode() {
    const explicit = save && save.settings ? save.settings.controlMode : '';
    if (explicit === 'band' || explicit === 'anywhere') return explicit;
    return 'anywhere';
  }

  function hideBandJoystick() {
    if (el.controlBand) el.controlBand.classList.remove('is-active');
    if (el.joystickBase) el.joystickBase.classList.add('hidden');
    if (el.joystickKnob) el.joystickKnob.style.transform = '';
  }

  function syncControlBand() {
    const active = Boolean(game
      && game.state !== 'home'
      && game.state !== 'result'
      && effectiveControlMode() === 'band');
    el.app.classList.toggle('play-band', active);
    if (el.controlBand) el.controlBand.classList.toggle('hidden', !active);
    if (!active) {
      if (game && game.joystick) resetJoystick();
      else hideBandJoystick();
    }
    resize();
  }

  function updateControlModeUI() {
    if (!el.controlModeBtn) return;
    const mode = effectiveControlMode();
    el.controlModeBtn.textContent = mode === 'band' ? '操控方式：两指操作区' : '操控方式：跟随触控';
    el.controlModeBtn.classList.toggle('is-anywhere', mode === 'anywhere');
    el.controlModeBtn.setAttribute('aria-label', `${el.controlModeBtn.textContent}，点击切换`);
  }

  function toggleControlMode() {
    if (!save) return;
    const next = effectiveControlMode() === 'band' ? 'anywhere' : 'band';
    save.settings.controlMode = next;
    persist();
    updateControlModeUI();
    if (game && game.state === 'home') syncControlBand();
    toast(next === 'band' ? '已切换：两指操作区（下一局生效）' : '已切换：跟随触控（下一局生效）');
  }

  function pauseGame() {
    if (!game || game.state !== 'playing') return;
    game.state = 'paused';
    resetJoystick();
    game.shake = 0;
    game.flash = 0;
    if (el.toast) el.toast.classList.remove('show');
    updatePauseStats();
    el.pause.classList.remove('hidden');
    if (el.dashBtn) el.dashBtn.classList.add('hidden');
    sfx('click');
  }

  function resumeGame() {
    if (!game || game.state !== 'paused') return;
    game.state = 'playing';
    el.pause.classList.add('hidden');
    acc = 0;
    sfx('click');
  }

  function togglePause() {
    if (!game) return;
    if (game.state === 'playing') pauseGame();
    else if (game.state === 'paused') resumeGame();
  }

  function openHelp() {
    if (!game || game.state !== 'home') return;
    el.help.classList.remove('hidden');
    sfx('click');
  }

  function closeHelp() {
    el.help.classList.add('hidden');
    sfx('click');
  }

  // ---------- upgrade flow ----------

  function openUpgrade() {
    if (!game || (game.state !== 'playing' && game.state !== 'upgrade')) return;
    if (game.pending <= 0) return;

    const offerLevel = game.level - game.pending + 1;
    const options = rollUpgradeOptions(offerLevel);
    game.upgradeOfferLevel = offerLevel;
    game.upgradeOptions = options;
    game.state = 'upgrade';
    resetJoystick();
    if (el.toast) el.toast.classList.remove('show');

    el.upgradeTitle.textContent = `升级 · Lv ${offerLevel}`;
    el.upgradeSub.textContent = '四选一 · 选前选后数值都会显示';
    el.upgradeCards.innerHTML = '';

    options.forEach((id, index) => {
      const def = getUpgradeDef(id);
      if (!def) return;
      const owned = game.upgrades[id] || 0;
      const maxLabel = Number.isFinite(def.max) ? def.max : '∞';
      const scopeLabel = def.endlessOnly ? '无尽 · ' : '';
      const preview = previewUpgrade(id);
      const previewHtml = preview.length
        ? `<div class="card-preview">${preview.map((line) => `<span>${escapeHtml(line)}</span>`).join('')}</div>`
        : '';
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'upgrade-card';
      btn.style.setProperty('--accent', def.color || COLORS.cyan);
      btn.setAttribute('aria-label', `${def.name}：${def.desc}${preview.length ? `；${preview.join('；')}` : ''}`);
      btn.innerHTML = `
        <div class="card-top">${def.fallback ? '<span>即时补给</span>' : `<span>${scopeLabel}Lv ${owned + 1} / ${maxLabel}</span>`}</div>
        <div class="card-icon">${def.icon}</div>
        <div class="card-name">${def.name}</div>
        <div class="card-desc">${def.desc}</div>
        ${previewHtml}
        <div class="card-pick">选择 ${index + 1}</div>
      `;
      btn.addEventListener('click', () => chooseUpgrade(index));
      el.upgradeCards.appendChild(btn);
    });

    el.upgrade.classList.remove('hidden');
  }

  function chooseUpgrade(index) {
    if (!game || game.state !== 'upgrade') return;
    const id = game.upgradeOptions[index];
    if (!id) return;
    const def = getUpgradeDef(id);
    if (!def) return;

    if (!def.fallback) {
      game.upgrades[id] = (game.upgrades[id] || 0) + 1;
    }
    applyUpgrade(id);
    game.pending = Math.max(0, game.pending - 1);
    el.upgrade.classList.add('hidden');
    sfx('pick');

    if (game.pending > 0) {
      openUpgrade();
    } else {
      game.state = 'playing';
      acc = 0;
    }
    updateHUD();
  }

  function checkLevelUp() {
    if (!game || game.state !== 'playing') return;

    let leveled = false;
    const cap = levelCap();
    while (game.level < cap && game.xp >= xpToNext(game.level)) {
      game.xp -= xpToNext(game.level);
      game.level += 1;
      game.pending += 1;
      leveled = true;
    }
    if (game.level >= cap) game.xp = 0;

    if (leveled) {
      sfx('level');
      if (game.player) {
        game.shockwaves.push({
          x: game.player.x,
          y: game.player.y,
          r: 12,
          maxR: 110,
          life: 0.45,
          maxLife: 0.45,
          color: COLORS.cyan,
          width: 3
        });
        game.shake = Math.max(game.shake, 2.5);
      }
    }

    if (game.pending > 0) openUpgrade();
    updateHUD();
  }

  // ---------- player input and combat ----------

  function resetJoystick() {
    const j = game && game.joystick;
    if (!j) return;
    const pointerId = j.pointerId;
    j.active = false;
    j.pointerId = null;
    j.dx = 0;
    j.dy = 0;
    j.mag = 0;
    j.nx = 0;
    j.ny = 0;
    j.band = false;
    hideBandJoystick();
    if (pointerId !== null && pointerId !== undefined) {
      try {
        canvas.releasePointerCapture(pointerId);
      } catch (err) {
        // Ignore. The pointer may already be released.
      }
      try {
        if (el.joystickZone) el.joystickZone.releasePointerCapture(pointerId);
      } catch (err) {
        // Ignore. The pointer may already be released.
      }
    }
  }

  function pointerPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * LOGIC_W,
      y: ((e.clientY - rect.top) / rect.width) * LOGIC_W
    };
  }

  function onPointerDown(e) {
    if (!game || game.state !== 'playing') return;
    if (el.app.classList.contains('play-band')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (game.joystick.active) return;
    ensureAudio();

    const pos = pointerPos(e);
    const j = game.joystick;
    j.active = true;
    j.pointerId = e.pointerId;
    j.band = false;
    j.ox = pos.x;
    j.oy = pos.y;
    j.dx = 0;
    j.dy = 0;
    j.mag = 0;
    j.nx = 0;
    j.ny = 0;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch (err) {
      // Ignore.
    }
    e.preventDefault();
  }

  function onPointerMove(e) {
    const j = game && game.joystick;
    if (!j || !j.active || e.pointerId !== j.pointerId) return;

    const pos = pointerPos(e);
    let dx = pos.x - j.ox;
    let dy = pos.y - j.oy;
    const d = Math.hypot(dx, dy);
    const radius = JOY_RADIUS;
    if (d > radius) {
      dx = (dx / d) * radius;
      dy = (dy / d) * radius;
    }
    j.dx = dx;
    j.dy = dy;
    // A sqrt response curve gives small drags more immediate speed.
    j.mag = Math.min(1, Math.sqrt(d / radius));
    if (d > 0.001) {
      const base = d > radius ? radius : d;
      j.nx = dx / base;
      j.ny = dy / base;
    } else {
      j.nx = 0;
      j.ny = 0;
    }
    e.preventDefault();
  }

  function onPointerUp(e) {
    const j = game && game.joystick;
    if (!j || !j.active || e.pointerId !== j.pointerId) return;
    resetJoystick();
  }

  function onBandJoystickDown(e) {
    if (!game || game.state !== 'playing') return;
    if (!el.app.classList.contains('play-band')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (game.joystick.active) return;
    ensureAudio();
    const bandRect = el.controlBand.getBoundingClientRect();
    const radius = BAND_JOY_RADIUS + 8;
    const x = clamp(e.clientX - bandRect.left, radius, bandRect.width - radius);
    const y = clamp(e.clientY - bandRect.top, radius, bandRect.height - radius);
    const j = game.joystick;
    j.active = true;
    j.pointerId = e.pointerId;
    j.band = true;
    j.ox = x;
    j.oy = y;
    j.dx = 0;
    j.dy = 0;
    j.mag = 0;
    j.nx = 0;
    j.ny = 0;
    if (el.joystickBase) {
      el.joystickBase.style.left = `${x}px`;
      el.joystickBase.style.top = `${y}px`;
      el.joystickBase.classList.remove('hidden');
    }
    if (el.joystickKnob) el.joystickKnob.style.transform = '';
    if (el.controlBand) el.controlBand.classList.add('is-active');
    try {
      el.joystickZone.setPointerCapture(e.pointerId);
    } catch (err) {
      // Ignore.
    }
    e.preventDefault();
  }

  function onBandJoystickMove(e) {
    const j = game && game.joystick;
    if (!j || !j.active || !j.band || e.pointerId !== j.pointerId) return;
    const bandRect = el.controlBand.getBoundingClientRect();
    let dx = e.clientX - bandRect.left - j.ox;
    let dy = e.clientY - bandRect.top - j.oy;
    let d = Math.hypot(dx, dy);
    if (d > BAND_JOY_RADIUS) {
      const k = BAND_JOY_RADIUS / d;
      dx *= k;
      dy *= k;
      d = BAND_JOY_RADIUS;
    }
    j.dx = dx;
    j.dy = dy;
    j.mag = Math.min(1, Math.sqrt(d / BAND_JOY_RADIUS));
    if (d > 0.001) {
      j.nx = dx / d;
      j.ny = dy / d;
    } else {
      j.nx = 0;
      j.ny = 0;
    }
    if (el.joystickKnob) {
      el.joystickKnob.style.transform = `translate(-50%, -50%) translate(${dx}px, ${dy}px)`;
    }
    e.preventDefault();
  }

  function onBandJoystickUp(e) {
    const j = game && game.joystick;
    if (!j || !j.active || !j.band || e.pointerId !== j.pointerId) return;
    resetJoystick();
  }

  function findTarget() {
    const p = game.player;
    if (!p) return null;
    let best = 320 * 320;
    let target = null;

    for (const e of game.enemies) {
      if (e.dead) continue;
      // Do not waste bullets (or XP drops) on enemies that are still off-screen.
      if (e.x < 0 || e.x > W || e.y < 0 || e.y > H) continue;
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < best) {
        best = d2;
        target = e;
      }
    }

    const b = game.boss;
    if (b && b.hp > 0) {
      const dx = b.x - p.x;
      const dy = b.y - p.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < best) {
        best = d2;
        target = b;
      }
    }
    return target;
  }

  function fire(target) {
    const p = game.player;
    if (!p) return;
    const base = Math.atan2(target.y - p.y, target.x - p.x);
    const count = p.multishot;
    const addBullet = (angle, mult = 1) => {
      const crit = Math.random() < p.crit;
      game.bullets.push({
        x: p.x + Math.cos(angle) * (p.r + 4),
        y: p.y + Math.sin(angle) * (p.r + 4),
        vx: Math.cos(angle) * 640,
        vy: Math.sin(angle) * 640,
        r: 4 * p.bulletSize,
        dmg: p.damage * mult * (crit ? p.critMul : 1),
        color: p.weaponColor || COLORS.cyan,
        crit,
        pierce: p.pierce,
        bounces: p.bounce,
        homing: p.homing,
        life: 1.2,
        hit: new Set(),
        chainUsed: false,
        dead: false
      });
    };

    for (let i = 0; i < count; i++) {
      addBullet(base + (i - (count - 1) / 2) * 0.16);
    }
    for (let s = 0; s < p.spread; s++) {
      const offset = 0.34 + s * 0.16;
      addBullet(base - offset, 0.65);
      addBullet(base + offset, 0.65);
    }
    if (game.evolutions.fan) {
      const offset = 0.34 + p.spread * 0.16;
      addBullet(base - offset, 0.8);
      addBullet(base + offset, 0.8);
    }

    if (game.particles.length < 500) {
      game.particles.push({
        x: p.x + Math.cos(base) * (p.r + 4),
        y: p.y + Math.sin(base) * (p.r + 4),
        vx: Math.cos(base) * 130,
        vy: Math.sin(base) * 130,
        life: 0.12,
        maxLife: 0.12,
        size: 2,
        color: '#b9fbff'
      });
    }
    sfx('shoot');
  }

  function triggerNova() {
    const p = game.player;
    if (!p) return;
    const blizzard = Boolean(game.evolutions.blizzard);
    const radius = (125 + (p.nova - 1) * 35) * (blizzard ? 1.25 : 1);
    const dmg = (55 + (p.nova - 1) * 35) * (blizzard ? 1.25 : 1);

    for (const e of game.enemies) {
      if (e.dead) continue;
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d < radius + e.r) {
        damageEnemy(e, dmg, false);
        if (blizzard) {
          e.slowT = 2;
          e.slowMul = Math.min(e.slowMul || 1, 0.5);
        }
        if (d > 0.001) {
          e.x += (dx / d) * 18;
          e.y += (dy / d) * 18;
        }
      }
    }

    const b = game.boss;
    if (b && b.hp > 0) {
      const dx = b.x - p.x;
      const dy = b.y - p.y;
      if (Math.hypot(dx, dy) < radius + b.r) {
        damageBoss(dmg, false);
        if (blizzard) {
          b.slowT = 2;
          b.slowMul = Math.min(b.slowMul || 1, 0.5);
        }
      }
    }

    game.shockwaves.push({
      x: p.x,
      y: p.y,
      r: 12,
      maxR: radius,
      life: 0.4,
      maxLife: 0.4,
      color: COLORS.yellow,
      width: 5
    });
    game.shake = Math.max(game.shake, 4);
    game.flash = Math.max(game.flash, 0.06);
    sfx('nova');
  }

  function dash() {
    if (!game || game.state !== 'playing') return;
    const p = game.player;
    if (!p || p.dead || p.dashCd > 0 || p.dashT > 0) return;

    let ix = 0;
    let iy = 0;
    const j = game.joystick;
    if (j.active) {
      ix += j.nx * j.mag;
      iy += j.ny * j.mag;
    }
    if (game.keys.KeyW || game.keys.ArrowUp) iy -= 1;
    if (game.keys.KeyS || game.keys.ArrowDown) iy += 1;
    if (game.keys.KeyA || game.keys.ArrowLeft) ix -= 1;
    if (game.keys.KeyD || game.keys.ArrowRight) ix += 1;
    if (Math.hypot(ix, iy) < 0.1) {
      ix = p.lastMoveX || 0;
      iy = p.lastMoveY || 0;
    }
    if (Math.hypot(ix, iy) < 0.1) {
      ix = Math.cos(game.aimAngle);
      iy = Math.sin(game.aimAngle);
    }

    const len = Math.hypot(ix, iy) || 1;
    p.dashVx = (ix / len) * DASH_SPEED;
    p.dashVy = (iy / len) * DASH_SPEED;
    p.dashT = DASH_TIME;
    p.dashCd = p.dashCooldown || DASH_COOLDOWN;
    p.invuln = Math.max(p.invuln, 0.24);
    if (p.character === 'ranger') p.rangerT = 2;
    game.shockwaves.push({
      x: p.x,
      y: p.y,
      r: 8,
      maxR: 70,
      life: 0.28,
      maxLife: 0.28,
      color: p.characterColor || COLORS.cyan,
      width: 3
    });
    game.shake = Math.max(game.shake, 2.2);
    sfx('dash');
  }

  function updatePlayer(dt) {
    const p = game.player;
    if (!p || p.dead) return;

    p.invuln = Math.max(0, p.invuln - dt);
    p.rapidT = Math.max(0, (p.rapidT || 0) - dt);
    p.rangerT = Math.max(0, (p.rangerT || 0) - dt);
    p.dashCd = Math.max(0, (p.dashCd || 0) - dt);
    if (game.mode === 'endless' && game.endlessBuff) {
      game.endlessBuffT -= dt;
      if (game.endlessBuffT <= 0) rotateEndlessBuff();
    }
    if (p.regen > 0 && p.hp > 0 && p.hp < p.maxHp) {
      p.hp = Math.min(p.maxHp, p.hp + p.regen * dt);
    }

    if (p.shieldMax > 0 && p.shield < p.shieldMax) {
      p.shieldCd -= dt;
      if (p.shieldCd <= 0) {
        p.shield += 1;
        p.shieldCd = p.shieldRecharge;
        game.shockwaves.push({
          x: p.x,
          y: p.y,
          r: 10,
          maxR: 70,
          life: 0.35,
          maxLife: 0.35,
          color: COLORS.cyan,
          width: 3
        });
        sfx('pick');
      }
    }

    let ix = 0;
    let iy = 0;
    const j = game.joystick;
    if (j.active) {
      ix += j.nx * j.mag;
      iy += j.ny * j.mag;
    }
    if (game.keys.KeyW || game.keys.ArrowUp) iy -= 1;
    if (game.keys.KeyS || game.keys.ArrowDown) iy += 1;
    if (game.keys.KeyA || game.keys.ArrowLeft) ix -= 1;
    if (game.keys.KeyD || game.keys.ArrowRight) ix += 1;

    const len = Math.hypot(ix, iy);
    if (len > 1) {
      ix /= len;
      iy /= len;
    }
    const inputLen = Math.hypot(ix, iy);
    if (inputLen > 0.12) {
      p.lastMoveX = ix / inputLen;
      p.lastMoveY = iy / inputLen;
    }

    const top = Math.min(96, H * 0.3);
    if (p.dashT > 0) {
      p.dashT = Math.max(0, p.dashT - dt);
      p.x = clamp(p.x + p.dashVx * dt, p.r + 8, W - p.r - 8);
      p.y = clamp(p.y + p.dashVy * dt, top, H - p.r - 10);
    } else {
      const moveSpeed = p.speed * (p.rangerT > 0 ? 1.15 : 1);
      p.x = clamp(p.x + ix * moveSpeed * dt, p.r + 8, W - p.r - 8);
      p.y = clamp(p.y + iy * moveSpeed * dt, top, H - p.r - 10);
    }

    p.trail.unshift({ x: p.x, y: p.y });
    if (p.trail.length > 10) p.trail.pop();

    const target = findTarget();
    if (target) {
      game.aimAngle = Math.atan2(target.y - p.y, target.x - p.x);
    }

    p.fireCd -= dt;
    if (p.fireCd <= 0 && target) {
      fire(target);
      const interval = p.fireInterval * (p.rapidT > 0 ? 0.5 : 1) * (p.rangerT > 0 ? 0.8 : 1);
      p.fireCd = Math.max(0.05, interval);
    } else if (p.fireCd < 0) {
      p.fireCd = 0;
    }

    if (p.nova > 0) {
      p.novaCd -= dt;
      if (p.novaCd <= 0) {
        triggerNova();
        p.novaCd = p.nova >= 2 ? 7 : 9;
      }
    }
  }

  function damagePlayer(amount) {
    const p = game.player;
    if (!p || p.dead || game.state !== 'playing' || p.invuln > 0) return;

    if (p.shield > 0) {
      p.shield -= 1;
      p.shieldCd = p.shieldRecharge;
      p.invuln = Math.max(p.invuln, 0.35);
      game.flash = Math.max(game.flash, 0.12);
      game.shake = Math.max(game.shake, 5);
      spawnBurst(p.x, p.y, COLORS.cyan, 10);
      game.shockwaves.push({
        x: p.x,
        y: p.y,
        r: 10,
        maxR: 60,
        life: 0.35,
        maxLife: 0.35,
        color: COLORS.cyan,
        width: 3
      });
      if (game.evolutions.shieldburst) shieldBurst(p);
      triggerThorns(p);
      sfx('shield');
      return;
    }

    amount *= Math.max(0.2, 1 - (p.armor || 0));
    p.hp -= amount;
    triggerThorns(p);
    p.invuln = 0.78;
    game.flash = Math.max(game.flash, 0.26);
    game.shake = Math.max(game.shake, 8);
    addDamageText(p.x, p.y - 18, `-${Math.round(amount)}`, 'hurt');
    sfx('hurt');

    if (p.hp <= 0) {
      p.hp = 0;
      p.dead = true;
      spawnBurst(p.x, p.y, COLORS.cyan, 26);
      spawnBurst(p.x, p.y, COLORS.pink, 14);
      game.shake = Math.max(game.shake, 16);
      endRun('dead');
    }
  }

  function damageAreaAt(x, y, radius, dmg, color, source) {
    for (const enemy of [...game.enemies]) {
      if (enemy.dead) continue;
      if (Math.hypot(enemy.x - x, enemy.y - y) < radius + enemy.r) {
        damageEnemy(enemy, dmg, false, source || 'explosion');
      }
    }
    const boss = game.boss;
    if (boss && boss.hp > 0 && Math.hypot(boss.x - x, boss.y - y) < radius + boss.r) {
      damageBoss(dmg, false);
    }
    game.shockwaves.push({
      x,
      y,
      r: 10,
      maxR: radius,
      life: 0.35,
      maxLife: 0.35,
      color,
      width: 3
    });
  }

  function triggerThorns(p) {
    if (!p || !p.thorns) return;
    const dmg = 10 + p.thorns * 6;
    damageAreaAt(p.x, p.y, 75 + p.thorns * 6, dmg, '#ff8a5c', 'thorns');
    sfx('hurt');
  }

  function triggerEcho(p, x, y) {
    if (!p || !p.echo) return;
    const radius = 50 + p.echo * 8;
    const dmg = 12 + p.echo * 7;
    damageAreaAt(x, y, radius, dmg, '#b388ff', 'explosion');
    sfx('bomb');
  }

  function triggerChain(bullet, origin) {
    const p = game.player;
    if (!p || !p.chain || !bullet || bullet.chainUsed) return;
    bullet.chainUsed = true;
    if (Math.random() >= 0.15 + p.chain * 0.1) return;
    let target = null;
    let best = 160 * 160;
    for (const enemy of game.enemies) {
      if (enemy.dead || enemy === origin) continue;
      const dx = enemy.x - bullet.x;
      const dy = enemy.y - bullet.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < best) {
        best = d2;
        target = enemy;
      }
    }
    if (!target) return;
    const dmg = bullet.dmg * (0.35 + p.chain * 0.1);
    damageEnemy(target, dmg, false, 'chain');
    game.shockwaves.push({
      x: target.x,
      y: target.y,
      r: 8,
      maxR: 45,
      life: 0.22,
      maxLife: 0.22,
      color: '#ffe066',
      width: 2
    });
    sfx('nova');
  }

  function shieldBurst(p) {
    const radius = 150;
    const dmg = 30 + (p.shieldMax || 1) * 12 + game.level * 2;
    for (const enemy of [...game.enemies]) {
      if (enemy.dead) continue;
      if (Math.hypot(enemy.x - p.x, enemy.y - p.y) < radius + enemy.r) {
        damageEnemy(enemy, dmg, false, 'explosion');
      }
    }
    const boss = game.boss;
    if (boss && boss.hp > 0 && Math.hypot(boss.x - p.x, boss.y - p.y) < radius + boss.r) {
      damageBoss(dmg, false);
    }
    p.hp = Math.min(p.maxHp, p.hp + 5);
    game.shockwaves.push({
      x: p.x,
      y: p.y,
      r: 16,
      maxR: radius,
      life: 0.38,
      maxLife: 0.38,
      color: COLORS.cyan,
      width: 4
    });
    game.shake = Math.max(game.shake, 6);
    sfx('bomb');
  }

  // ---------- entities and combat resolution ----------

  function enemyLimit() {
    if (!game) return MAX_ENEMIES;
    if (game.mode !== 'endless') return MAX_ENEMIES;
    return MAX_ENEMIES + Math.min(8, Math.floor(threatLevelAt(game.t)));
  }

  function makeElite(enemy, threat) {
    if (threat < 2 || enemy.kind === 'spawnling') return;
    if (Math.random() >= Math.min(0.10, (threat - 1) * 0.008)) return;
    const roll = Math.random();
    if (roll < 0.36) {
      enemy.elite = 'swift';
      enemy.speed *= 1.34;
      enemy.speedMul *= 1.34;
      enemy.hp *= 1.25;
      enemy.xp = Math.max(1, Math.round(enemy.xp * 1.5));
    } else if (roll < 0.68) {
      enemy.elite = 'armored';
      enemy.armor = Math.min(0.7, (enemy.armor || 0) + 0.3);
      enemy.hp *= 1.4;
      enemy.xp = Math.max(1, Math.round(enemy.xp * 1.6));
    } else {
      enemy.elite = 'giant';
      enemy.r *= 1.24;
      enemy.hp *= 1.65;
      enemy.contact *= 1.2;
      enemy.speed *= 0.92;
      enemy.speedMul *= 0.92;
      enemy.xp = Math.max(1, Math.round(enemy.xp * 1.8));
    }
    enemy.maxHp = enemy.hp;
  }

  function spawnEnemy(kind, nx, ny) {
    const base = ENEMY_TYPES[kind];
    if (!base) return;
    const threat = game.mode === 'endless' ? threatLevelAt(game.t) : 0;
    const late = game.mode === 'endless' ? Math.max(0, game.t - 300) : 0;
    const affix = game.affixEffects || {};
    const hpMul = (1 + (0.85 * Math.min(game.t, 300)) / 120)
      * (1 + threat * 0.10)
      * (1 + late * 0.0008)
      * (affix.enemyHp || 1);
    const speedMul = (1 + Math.min(0.30, threat * 0.008)) * (affix.enemySpeed || 1);
    const contactMul = (1 + threat * 0.025 + late * 0.00035) * (affix.enemyDamage || 1);
    const id = ++game.enemyIdCounter;
    const x = nx * W;
    const y = ny * H;
    const hp = base.hp * hpMul;
    const enemy = {
      id,
      kind,
      x,
      y,
      r: base.r,
      hp,
      maxHp: hp,
      speed: base.speed * (0.94 + (id % 5) * 0.03) * speedMul,
      speedMul,
      contact: base.contact * contactMul,
      xp: base.xp,
      color: base.color,
      armor: base.armor || 0,
      elite: null,
      grace: 0.35,
      flash: 0,
      age: 0,
      dead: false,
      state: 'idle',
      chargeCd: 0.8 + (id % 4) * 0.25,
      windT: 0,
      dashT: 0,
      aimAngle: 0,
      vx: 0,
      vy: 0,
      shootCd: 1.4 + (id % 5) * 0.18,
      strafeDir: id % 2 === 0 ? 1 : -1,
      fuse: -1,
      slowT: 0,
      slowMul: 1
    };
    makeElite(enemy, threat);
    game.enemies.push(enemy);
  }

  function spawnFromSchedule() {
    if (!game) return;

    if (game.mode === 'endless' && game.t > game.scheduleUntil - 60) {
      const nextUntil = game.scheduleUntil + ENDLESS_CHUNK;
      const nextEvents = buildEndlessSchedule(game.seedKey, game.scheduleUntil, nextUntil);
      for (const event of nextEvents) game.spawns.push(event);
      game.scheduleUntil = nextUntil;
    }

    while (game.spawnIdx < game.spawns.length && game.spawns[game.spawnIdx].t <= game.t) {
      const s = game.spawns[game.spawnIdx];
      game.spawnIdx += 1;
      // Boss fights are clean: regular waves pause and events during the boss are skipped.
      if (game.boss) continue;
      if (game.enemies.length < enemyLimit()) spawnEnemy(s.kind, s.nx, s.ny);
    }
  }

  function fireEnemyBullet(x, y, angle, speed, dmg) {
    game.enemyBullets.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      r: 5,
      dmg,
      life: 7,
      age: 0,
      dead: false
    });
  }

  function updateEnemies(dt) {
    const p = game.player;
    if (!p) return;

    for (const e of game.enemies) {
      if (e.dead) continue;
      e.grace = Math.max(0, e.grace - dt);
      e.flash = Math.max(0, e.flash - dt);
      e.slowT = Math.max(0, e.slowT - dt);
      e.age += dt;
      const slow = e.slowT > 0 ? e.slowMul : 1;

      const dx = p.x - e.x;
      const dy = p.y - e.y;
      const dist = Math.hypot(dx, dy) || 1;

      if (e.kind === 'chaser' || e.kind === 'spawnling' || e.kind === 'splitter' || e.kind === 'tank') {
        e.x += (dx / dist) * e.speed * slow * dt;
        e.y += (dy / dist) * e.speed * slow * dt;
      } else if (e.kind === 'charger') {
        if (e.state === 'idle') {
          e.chargeCd -= dt;
          if (dist > 70) {
            e.x += (dx / dist) * e.speed * slow * dt;
            e.y += (dy / dist) * e.speed * slow * dt;
          }
          if (e.chargeCd <= 0 && dist < 290 && dist > 40) {
            e.state = 'wind';
            e.windT = 0.62;
            e.aimAngle = Math.atan2(dy, dx);
            sfx('charge');
          }
        } else if (e.state === 'wind') {
          e.windT -= dt;
          e.aimAngle = Math.atan2(dy, dx);
          if (e.windT <= 0) {
            e.state = 'dash';
            e.dashT = 0.36;
            e.vx = Math.cos(e.aimAngle) * 340 * (e.speedMul || 1) * slow;
            e.vy = Math.sin(e.aimAngle) * 340 * (e.speedMul || 1) * slow;
          }
        } else if (e.state === 'dash') {
          e.x += e.vx * dt;
          e.y += e.vy * dt;
          e.dashT -= dt;
          if (e.dashT <= 0) {
            e.state = 'idle';
            e.chargeCd = 1.45;
            e.vx = 0;
            e.vy = 0;
          }
        }
      } else if (e.kind === 'shooter') {
        e.shootCd -= dt;
        const inside = e.x >= 0 && e.x <= W && e.y >= 0 && e.y <= H;

        if (!inside) {
          e.x += (dx / dist) * e.speed * slow * dt;
          e.y += (dy / dist) * e.speed * slow * dt;
        } else if (dist > 270) {
          e.x += (dx / dist) * e.speed * slow * dt;
          e.y += (dy / dist) * e.speed * slow * dt;
        } else if (dist < 150) {
          e.x -= (dx / dist) * e.speed * 1.15 * slow * dt;
          e.y -= (dy / dist) * e.speed * 1.15 * slow * dt;
        } else {
          const sx = -dy / dist;
          const sy = dx / dist;
          e.x += sx * 42 * e.strafeDir * slow * dt;
          e.y += sy * 42 * e.strafeDir * slow * dt;
        }

        if (inside && e.x < 30) e.strafeDir = 1;
        if (inside && e.x > W - 30) e.strafeDir = -1;

        if (e.shootCd <= 0 && inside) {
          const threat = game.mode === 'endless' ? threatLevelAt(game.t) : 0;
          fireEnemyBullet(
            e.x + (dx / dist) * (e.r + 3),
            e.y + (dy / dist) * (e.r + 3),
            Math.atan2(dy, dx),
            112,
            enemyThreatDamage(8)
          );
          e.shootCd = Math.max(1.15, (2.35 + (e.id % 3) * 0.22) * (1 - Math.min(0.28, threat * 0.014)));
        }
      } else if (e.kind === 'bomber') {
        if (e.fuse < 0) {
          e.x += (dx / dist) * e.speed * slow * dt;
          e.y += (dy / dist) * e.speed * slow * dt;
          if (dist < 135) {
            e.fuse = 0.75;
            sfx('charge');
          }
        } else {
          e.fuse -= dt;
          if (e.fuse <= 0) {
            detonateBomber(e);
            if (game.state !== 'playing') return;
            continue;
          }
        }
      }

      if (!e.dead && e.grace <= 0) {
        const pdx = p.x - e.x;
        const pdy = p.y - e.y;
        if (Math.hypot(pdx, pdy) < e.r + p.r - 2) {
          damagePlayer(e.contact);
          if (game.state !== 'playing') return;
        }
      }
    }
  }

  function detonateBomber(e) {
    if (!e || e.dead) return;
    e.dead = true;
    const p = game.player;
    spawnBurst(e.x, e.y, e.color, 24);
    game.shockwaves.push({
      x: e.x,
      y: e.y,
      r: 10,
      maxR: 100,
      life: 0.4,
      maxLife: 0.4,
      color: COLORS.orange,
      width: 4
    });
    game.shake = Math.max(game.shake, 6);
    if (p && Math.hypot(p.x - e.x, p.y - e.y) < 95) {
      damagePlayer(enemyThreatDamage(18));
    }
    sfx('bomb');
  }

  function damageEnemy(e, dmg, crit, source) {
    if (!e || e.dead) return;
    const p = game.player;
    if (p && p.execute && e.maxHp > 0 && e.hp / e.maxHp <= 0.35) dmg *= 1 + p.execute;
    if (e.armor) dmg *= 1 - e.armor * (1 - ((p && p.armorPen) || 0));
    e.hp -= dmg;
    e.flash = 0.08;

    if (p && p.frost > 0) {
      e.slowT = 2;
      e.slowMul = Math.min(e.slowMul || 1, 1 - 0.16 * Math.min(3, p.frost));
    }

    addDamageText(
      e.x + (Math.random() - 0.5) * 10,
      e.y - e.r - 6,
      `${Math.round(dmg)}${crit ? '!' : ''}`,
      crit ? 'crit' : 'normal'
    );
    if (e.hp <= 0) killEnemy(e, source);
    sfx('hit');
  }

  function killEnemy(e, source) {
    if (!e || e.dead) return;
    e.dead = true;
    game.kills += 1;
    const p = game.player;

    const count = e.kind === 'tank' ? 16 : e.kind === 'charger' ? 12 : e.kind === 'splitter' ? 12 : e.kind === 'shooter' ? 10 : e.kind === 'spawnling' ? 5 : 8;
    spawnBurst(e.x, e.y, e.color, count);
    spawnGem(e.x, e.y, e.xp);
    if (game.mode === 'endless') {
      const base = e.kind === 'tank' ? 0.12
        : e.kind === 'bomber' ? 0.065
          : e.kind === 'charger' ? 0.04
            : e.kind === 'shooter' ? 0.032
              : e.kind === 'splitter' ? 0.035
                : e.kind === 'spawnling' ? 0.008
                  : 0.022;
      const chance = Math.min(0.6, base * (e.elite ? 1.6 : 1) * (1 + (p ? (p.loot || 0) : 0)));
      if (Math.random() < chance) spawnItem(e.x, e.y);
    }
    game.shake = Math.max(game.shake, e.kind === 'charger' || e.kind === 'tank' ? 2.4 : 1.2);
    sfx('kill');

    if (e.kind === 'splitter') {
      const offsets = [[-14, -10], [14, 10]];
      for (const offset of offsets) {
        if (game.enemies.length >= enemyLimit()) break;
        spawnEnemy('spawnling', (e.x + offset[0]) / W, (e.y + offset[1]) / H);
      }
    }

    if (p && p.lifesteal > 0 && p.hp > 0 && p.hp < p.maxHp) {
      p.hp = Math.min(p.maxHp, p.hp + p.lifesteal);
    }
    if (p && game.evolutions.bloodloop && p.hp > 0 && p.hp < p.maxHp) {
      p.hp = Math.min(p.maxHp, p.hp + Math.max(1, p.maxHp * 0.01));
    }
    if (p && p.recycle > 0 && Math.random() < p.recycle) {
      p.fireCd = 0;
    }
    if (p && p.echo > 0) {
      p.echoKills = (p.echoKills || 0) + 1;
      if (p.echoKills >= 5) {
        p.echoKills = 0;
        triggerEcho(p, e.x, e.y);
      }
    }

    if (p && p.explode > 0 && source !== 'explosion') {
      const radius = 60 + p.explode * 15;
      const dmg = 18 + p.explode * 10;
      const victims = game.enemies.filter((other) => (
        other !== e &&
        !other.dead &&
        Math.hypot(other.x - e.x, other.y - e.y) < radius + other.r
      ));
      for (const other of victims) {
        damageEnemy(other, dmg, false, 'explosion');
      }
      const boss = game.boss;
      if (boss && boss.hp > 0 && Math.hypot(boss.x - e.x, boss.y - e.y) < radius + boss.r) {
        damageBoss(dmg, false);
      }
      game.shockwaves.push({
        x: e.x,
        y: e.y,
        r: 10,
        maxR: radius,
        life: 0.35,
        maxLife: 0.35,
        color: COLORS.orange,
        width: 3
      });
      game.shake = Math.max(game.shake, 2.5);
      sfx('bomb');
    }
  }

  function damageBoss(dmg, crit) {
    const b = game.boss;
    if (!b || b.hp <= 0) return;
    if (b.armor) dmg *= 1 - b.armor;
    b.hp -= dmg;
    if (b.hp < 0) b.hp = 0;
    b.flash = 0.08;

    const p = game.player;
    if (p && p.frost > 0) {
      b.slowT = 2;
      b.slowMul = Math.min(b.slowMul || 1, 1 - 0.1 * Math.min(3, p.frost));
    }

    addDamageText(
      b.x + (Math.random() - 0.5) * 16,
      b.y - b.r - 6,
      `${Math.round(dmg)}${crit ? '!' : ''}`,
      crit ? 'crit' : 'boss'
    );
    sfx('hit');
  }

  function updateBossSpawn() {
    if (!game || game.boss) return;
    if (game.t < game.nextBossAt) return;
    spawnBoss();
  }

  function spawnBoss() {
    if (!game || game.boss || game.t < game.nextBossAt) return;

    const tier = game.bossKills || 0;
    const kind = BOSS_KINDS[tier % BOSS_KINDS.length];
    const threat = game.mode === 'endless' ? threatLevelAt(game.t) : 0;
    const late = game.mode === 'endless' ? Math.max(0, game.t - 300) : 0;
    const affix = game.affixEffects || {};
    const kindHp = kind.id === 'armored' ? 1.18 : kind.id === 'summoner' ? 0.9 : kind.id === 'fan' ? 0.94 : 1;
    const maxHp = 1300 * (1 + tier * 0.55) * (1 + threat * 0.06) * (1 + late * 0.0005) * (affix.enemyHp || 1) * kindHp;
    const radius = 38 + Math.min(8, tier * 1.5);
    const baseSpeed = (28 + Math.min(12, tier * 2)) * (1 + Math.min(0.14, threat * 0.006)) * (affix.enemySpeed || 1);
    const contact = (22 + Math.min(10, tier * 1.5)) * (1 + threat * 0.025 + late * 0.00035) * (affix.enemyDamage || 1);
    const ringFactor = kind.id === 'summoner' ? 0.68 : kind.id === 'fan' ? 0.72 : kind.id === 'armored' ? 0.85 : 1;
    const ringCount = Math.max(8, Math.round((14 + Math.min(6, tier * 2) + Math.min(4, Math.floor(threat / 4))) * ringFactor));

    for (const e of game.enemies) {
      if (!e.dead) {
        e.dead = true;
        spawnGem(e.x, e.y, e.xp);
        if (game.particles.length < 420) spawnBurst(e.x, e.y, e.color, 2);
      }
    }
    game.enemies = [];
    game.enemyBullets = [];
    game.nextBossAt = Infinity;

    game.boss = {
      x: W / 2,
      y: Math.max(150, Math.min(H * 0.26, 240)),
      r: radius,
      hp: maxHp,
      maxHp,
      tier,
      kind: kind.id,
      kindName: kind.name,
      kindColor: kind.color,
      armor: kind.id === 'armored' ? (0.28 + Math.min(0.2, tier * 0.015)) : 0,
      summonCd: kind.id === 'summoner' ? 6 : 0,
      fanCd: kind.id === 'fan' ? 4 : 0,
      baseSpeed,
      speed: baseSpeed,
      phase2: false,
      ringCd: 1.8,
      ringCount,
      ringSpeed: 108 + Math.min(24, tier * 3) + Math.min(22, threat * 1.0),
      dashSpeed: 330 * (1 + Math.min(0.14, threat * 0.006)),
      chargeCd: 4.5,
      state: 'idle',
      windT: 0,
      dashT: 0,
      vx: 0,
      vy: 0,
      aimAngle: 0,
      flash: 0,
      age: 0,
      contact,
      slowT: 0,
      slowMul: 1
    };

    game.shockwaves.push({
      x: W / 2,
      y: H / 2,
      r: 20,
      maxR: Math.max(W, H) * 0.95,
      life: 0.7,
      maxLife: 0.7,
      color: game.mode === 'endless' ? COLORS.orange : COLORS.pink,
      width: 6
    });
    game.shake = Math.max(game.shake, 12);
    game.flash = Math.max(game.flash, 0.2);
    sfx('boss');
  }

  function updateBoss(dt) {
    const b = game.boss;
    const p = game.player;
    if (!b || !p || b.hp <= 0) return;

    const threat = game.mode === 'endless' ? threatLevelAt(game.t) : 0;
    const tier = b.tier || 0;
    b.age += dt;
    b.flash = Math.max(0, b.flash - dt);
    b.slowT = Math.max(0, b.slowT - dt);
    const slow = b.slowT > 0 ? b.slowMul : 1;

    if (!b.phase2 && b.hp <= b.maxHp * 0.5) {
      b.phase2 = true;
      b.speed = b.baseSpeed * 1.35;
      game.shockwaves.push({
        x: b.x,
        y: b.y,
        r: 12,
        maxR: 230,
        life: 0.5,
        maxLife: 0.5,
        color: COLORS.pink,
        width: 5
      });
      game.shake = Math.max(game.shake, 8);
      addDamageText(b.x, b.y - b.r - 22, '狂暴', 'boss');
      sfx('charge');
    }

    let dx = p.x - b.x;
    let dy = p.y - b.y;
    const dist = Math.hypot(dx, dy) || 1;

    if (b.state === 'idle' || b.state === 'wind') {
      const sp = (b.state === 'wind' ? b.speed * 0.2 : b.speed) * slow;
      b.x += (dx / dist) * sp * dt;
      b.y += (dy / dist) * sp * dt;
    }

    if (b.state === 'wind') {
      b.windT -= dt;
      b.aimAngle = Math.atan2(dy, dx);
      if (b.windT <= 0) {
        b.state = 'dash';
        b.dashT = 0.42;
        b.vx = Math.cos(b.aimAngle) * (b.dashSpeed || 330) * slow;
        b.vy = Math.sin(b.aimAngle) * (b.dashSpeed || 330) * slow;
      }
    } else if (b.state === 'dash') {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.dashT -= dt;
      if (b.dashT <= 0) {
        b.state = 'idle';
        b.vx = 0;
        b.vy = 0;
        b.chargeCd = b.phase2 ? 4.8 : 6.2;
      }
    } else {
      b.chargeCd -= dt;
      if (b.chargeCd <= 0 && dist < 420) {
        b.state = 'wind';
        b.windT = b.phase2 ? 0.55 : 0.68;
        b.aimAngle = Math.atan2(dy, dx);
        sfx('charge');
      }
    }

    if (b.kind === 'summoner') {
      b.summonCd -= dt;
      if (b.summonCd <= 0) {
        b.summonCd = Math.max(6.5, 9.5 - Math.min(1.2, threat * 0.04) - Math.min(1.0, tier * 0.05));
        const adds = 2;
        const limit = enemyLimit();
        const types = b.phase2 ? ['chaser', 'charger', 'shooter'] : ['chaser', 'chaser', 'charger'];
        for (let i = 0; i < adds; i++) {
          if (game.enemies.length >= limit) break;
          const ang = (i / adds) * Math.PI * 2 + Math.random() * 0.8;
          const nx = (b.x + Math.cos(ang) * (b.r + 26)) / W;
          const ny = (b.y + Math.sin(ang) * (b.r + 26)) / H;
          spawnEnemy(types[Math.floor(Math.random() * types.length)], nx, ny);
        }
        game.shockwaves.push({
          x: b.x,
          y: b.y,
          r: 10,
          maxR: 110,
          life: 0.35,
          maxLife: 0.35,
          color: b.kindColor || COLORS.green,
          width: 3
        });
        sfx('pick');
      }
    } else if (b.kind === 'fan') {
      b.fanCd -= dt;
      if (b.fanCd <= 0) {
        b.fanCd = Math.max(3.0, 5.2 - Math.min(1.0, threat * 0.03) - Math.min(0.4, tier * 0.03));
        const aim = Math.atan2(dy, dx);
        const count = 5 + (b.phase2 ? 1 : 0);
        for (let i = 0; i < count; i++) {
          const a = aim + (i - (count - 1) / 2) * 0.15;
          fireEnemyBullet(
            b.x + Math.cos(a) * (b.r + 4),
            b.y + Math.sin(a) * (b.r + 4),
            a,
            150,
            enemyThreatDamage(6)
          );
        }
        sfx('shoot');
      }
    }

    if (b.state !== 'wind' && b.state !== 'dash') {
      b.ringCd -= dt;
      if (b.ringCd <= 0) {
        const count = b.ringCount + (b.phase2 ? 4 : 0);
        const speed = b.ringSpeed + (b.phase2 ? 17 : 0);
        const offset = game.t * 0.9;
        for (let i = 0; i < count; i++) {
          const a = offset + (i * Math.PI * 2) / count;
          fireEnemyBullet(b.x + Math.cos(a) * (b.r + 4), b.y + Math.sin(a) * (b.r + 4), a, speed, enemyThreatDamage(8));
        }
        b.ringCd = (b.phase2 ? 2.3 : 2.9) * (1 - Math.min(0.12, threat * 0.006));
      }
    }

    b.x = clamp(b.x, b.r + 20, W - b.r - 20);
    b.y = clamp(b.y, Math.min(120, H * 0.18) + b.r, H - b.r - 30);

    if (Math.hypot(p.x - b.x, p.y - b.y) < b.r + p.r - 4) {
      damagePlayer(b.contact);
    }
  }

  function steerBullet(b, level, dt) {
    let target = null;
    let best = 600 * 600;

    for (const e of game.enemies) {
      if (e.dead) continue;
      const dx = e.x - b.x;
      const dy = e.y - b.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < best) {
        best = d2;
        target = e;
      }
    }

    const boss = game.boss;
    if (boss && boss.hp > 0) {
      const dx = boss.x - b.x;
      const dy = boss.y - b.y;
      const d2 = dx * dx + dy * dy;
      if (d2 < best) {
        best = d2;
        target = boss;
      }
    }

    if (!target) return;
    const desired = Math.atan2(target.y - b.y, target.x - b.x);
    const current = Math.atan2(b.vy, b.vx);
    let diff = desired - current;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const maxTurn = 3.0 * level * dt;
    const angle = current + clamp(diff, -maxTurn, maxTurn);
    const speed = Math.hypot(b.vx, b.vy);
    b.vx = Math.cos(angle) * speed;
    b.vy = Math.sin(angle) * speed;
  }

  function updateBullets(dt) {
    for (const b of game.bullets) {
      if (b.dead) continue;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;

      if (b.life <= 0) {
        b.dead = true;
        continue;
      }
      if (b.x < 0 || b.x > W || b.y < 0 || b.y > H) {
        if (b.bounces > 0) {
          if (b.x < 0 || b.x > W) {
            b.vx *= -1;
            b.x = clamp(b.x, 0, W);
          }
          if (b.y < 0 || b.y > H) {
            b.vy *= -1;
            b.y = clamp(b.y, 0, H);
          }
          b.bounces -= 1;
        } else {
          b.dead = true;
          continue;
        }
      }

      if (b.homing > 0) {
        steerBullet(b, b.homing, dt);
      }

      for (const e of game.enemies) {
        if (e.dead || b.hit.has(e.id)) continue;
        const dx = e.x - b.x;
        const dy = e.y - b.y;
        const rad = e.r + b.r;
        if (dx * dx + dy * dy < rad * rad) {
          damageEnemy(e, b.dmg, b.crit);
          triggerChain(b, e);
          b.hit.add(e.id);
          if (b.pierce > 0) {
            b.pierce -= 1;
          } else {
            b.dead = true;
            break;
          }
        }
      }
      if (b.dead) continue;

      const boss = game.boss;
      if (boss && boss.hp > 0 && !b.hit.has('boss')) {
        const dx = boss.x - b.x;
        const dy = boss.y - b.y;
        const rad = boss.r + b.r;
        if (dx * dx + dy * dy < rad * rad) {
          damageBoss(b.dmg, b.crit);
          triggerChain(b, null);
          b.hit.add('boss');
          if (b.pierce > 0) {
            b.pierce -= 1;
          } else {
            b.dead = true;
          }
        }
      }
    }
  }

  function updateEnemyBullets(dt) {
    const p = game.player;
    for (const b of game.enemyBullets) {
      if (b.dead) continue;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      b.age += dt;
      if (b.life <= 0 || b.x < -30 || b.x > W + 30 || b.y < -30 || b.y > H + 30) {
        b.dead = true;
        continue;
      }
      if (p && !p.dead && Math.hypot(p.x - b.x, p.y - b.y) < p.r + b.r) {
        if (p.invuln <= 0) damagePlayer(b.dmg);
        b.dead = true;
      }
    }
  }

  function updateGems(dt) {
    const p = game.player;
    if (!p) return;

    for (const g of game.gems) {
      if (g.dead) continue;
      g.age += dt;
      if (g.age > g.life) {
        g.dead = true;
        continue;
      }

      const dx = p.x - g.x;
      const dy = p.y - g.y;
      const d = Math.hypot(dx, dy);

      if (d < p.pickup) {
        const pull = 330 + (1 - d / p.pickup) * 260;
        if (d > 0.001) {
          g.x += (dx / d) * pull * dt;
          g.y += (dy / d) * pull * dt;
        }
        if (d < 16) {
          game.xp += g.value * (p.xpGain || 1);
          g.dead = true;
        }
      }

      if (g.age < 0.5) {
        g.x += g.vx * dt;
        g.y += g.vy * dt;
      }
    }
  }

  function spawnGem(x, y, value) {
    if (!game || !game.gems) return;
    if (game.gems.length >= 260) return;
    game.gems.push({
      x,
      y,
      value,
      r: value >= 20 ? 9 : value >= 2 ? 5.5 : 4.5,
      age: 0,
      life: 30,
      vx: (Math.random() - 0.5) * 90,
      vy: (Math.random() - 0.5) * 90,
      dead: false
    });
  }

  function pickItemKind() {
    const roll = Math.random();
    if (roll < 0.34) return 'heal';
    if (roll < 0.60) return 'rapid';
    if (roll < 0.80) return 'magnet';
    return 'bomb';
  }

  function spawnItem(x, y, kind) {
    if (!game || !game.items || game.items.length >= 30) return;
    const type = kind || pickItemKind();
    const def = ITEMS[type];
    if (!def) return;
    game.items.push({
      kind: type,
      x,
      y,
      r: 11,
      age: 0,
      life: 30,
      vx: (Math.random() - 0.5) * 70,
      vy: (Math.random() - 0.5) * 70,
      dead: false
    });
  }

  function applyItem(item) {
    const p = game.player;
    const def = ITEMS[item.kind];
    if (!p || !def) return;
    let label = def.name;

    if (item.kind === 'heal') {
      const amount = Math.max(25, Math.round(p.maxHp * 0.3));
      p.hp = Math.min(p.maxHp, p.hp + amount);
      label = `${def.name} +${amount}`;
      sfx('pick');
    } else if (item.kind === 'rapid') {
      p.rapidT = Math.max(p.rapidT || 0, 8);
      label = `${def.name} · 8秒`;
      sfx('pick');
    } else if (item.kind === 'magnet') {
      let total = 0;
      for (const g of game.gems) {
        if (g.dead) continue;
        total += g.value;
        g.dead = true;
      }
      const gained = Math.round(total * (p.xpGain || 1));
      game.xp += gained;
      label = `${def.name} +${gained}经验`;
      sfx('pick');
    } else if (item.kind === 'bomb') {
      const dmg = 90 + game.level * 3;
      for (const e of [...game.enemies]) {
        if (e.dead) continue;
        damageEnemy(e, dmg, false, 'item');
      }
      if (game.boss && game.boss.hp > 0) damageBoss(dmg, false);
      game.enemyBullets = [];
      game.shockwaves.push({
        x: item.x,
        y: item.y,
        r: 18,
        maxR: 260,
        life: 0.5,
        maxLife: 0.5,
        color: def.color,
        width: 5
      });
      game.flash = Math.max(game.flash, 0.22);
      game.shake = Math.max(game.shake, 10);
      sfx('bomb');
    }

    addDamageText(p.x, p.y - 26, label, 'item', def.color);
    spawnBurst(item.x, item.y, def.color, 12);
  }

  function updateItems(dt) {
    const p = game.player;
    if (!p) return;

    for (const item of game.items) {
      if (item.dead) continue;
      item.age += dt;
      if (item.age > item.life) {
        item.dead = true;
        continue;
      }

      const dx = p.x - item.x;
      const dy = p.y - item.y;
      const d = Math.hypot(dx, dy);
      const reach = p.pickup + 40;
      if (d < reach) {
        const pull = 280 + (1 - Math.min(1, d / reach)) * 220;
        if (d > 0.001) {
          item.x += (dx / d) * pull * dt;
          item.y += (dy / d) * pull * dt;
        }
        if (d < 20) {
          applyItem(item);
          item.dead = true;
        }
      }

      if (item.age < 0.5) {
        item.x += item.vx * dt;
        item.y += item.vy * dt;
      }
    }
  }

  function spawnBurst(x, y, color, count) {
    if (!game || !game.particles) return;
    for (let i = 0; i < count; i++) {
      if (game.particles.length >= 500) break;
      const a = Math.random() * Math.PI * 2;
      const sp = 40 + Math.random() * 200;
      const life = 0.25 + Math.random() * 0.6;
      game.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        life,
        maxLife: life,
        size: 1.5 + Math.random() * 2.5,
        color
      });
    }
  }

  function addDamageText(x, y, text, kind, color) {
    if (!game || !game.damageTexts) return;
    if (game.damageTexts.length > 70) game.damageTexts.shift();
    const isCrit = kind === 'crit';
    const isHurt = kind === 'hurt';
    const isBoss = kind === 'boss';
    const isItem = kind === 'item';
    const life = isCrit ? 0.8 : isItem ? 1.05 : 0.65;
    game.damageTexts.push({
      x,
      y,
      text: String(text),
      life,
      maxLife: life,
      color: color || (isHurt ? '#ff6b81' : isCrit ? COLORS.yellow : isBoss ? '#ff9ab7' : '#ffffff'),
      size: isItem ? 15 : isCrit ? 18 : isHurt ? 18 : isBoss ? 14 : 13
    });
  }

  function cleanupDead() {
    if (!game) return;
    if (game.enemies.some((e) => e.dead)) game.enemies = game.enemies.filter((e) => !e.dead);
    if (game.bullets.some((b) => b.dead)) game.bullets = game.bullets.filter((b) => !b.dead);
    if (game.enemyBullets.some((b) => b.dead)) game.enemyBullets = game.enemyBullets.filter((b) => !b.dead);
    if (game.gems.some((g) => g.dead)) game.gems = game.gems.filter((g) => !g.dead);
    if (game.items.some((item) => item.dead)) game.items = game.items.filter((item) => !item.dead);
  }

  function killBoss() {
    const b = game.boss;
    if (!b) return;
    const tier = b.tier || 0;
    game.boss = null;
    game.bossKills = (game.bossKills || 0) + 1;
    game.enemyBullets = [];
    spawnBurst(b.x, b.y, COLORS.pink, 36);
    spawnBurst(b.x, b.y, COLORS.yellow, 22);
    game.shockwaves.push({
      x: b.x,
      y: b.y,
      r: 20,
      maxR: 280,
      life: 0.65,
      maxLife: 0.65,
      color: COLORS.yellow,
      width: 6
    });
    game.shake = Math.max(game.shake, 18);
    game.flash = Math.max(game.flash, 0.35);
    sfx('bossDie');

    if (game.mode === 'endless') {
      game.bonus += 1000 + tier * 500;
      game.nextBossAt = game.t + BOSS_RESPAWN_TIME;
      spawnGem(b.x, b.y, 20 + tier * 5);
      spawnItem(b.x, b.y);
      const p = game.player;
      const extraChance = Math.min(0.85, 0.35 + tier * 0.05 + (p ? (p.loot || 0) * 0.1 : 0));
      if (Math.random() < extraChance) {
        spawnItem(b.x + (Math.random() - 0.5) * 48, b.y + (Math.random() - 0.5) * 48);
      }
      if (p && !p.dead) p.hp = Math.min(p.maxHp, p.hp + 10);
      return;
    }

    endRun('win');
  }

  function updateEffects(dt) {
    if (!game) return;
    game.shake = Math.max(0, game.shake - dt * 42);
    game.flash = Math.max(0, game.flash - dt * 1.9);

    for (const p of game.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const drag = Math.max(0, 1 - dt * 2.2);
      p.vx *= drag;
      p.vy *= drag;
      p.life -= dt;
    }
    if (game.particles.some((p) => p.life <= 0)) {
      game.particles = game.particles.filter((p) => p.life > 0);
    }

    for (const t of game.damageTexts) {
      t.y -= dt * 30;
      t.life -= dt;
    }
    if (game.damageTexts.some((t) => t.life <= 0)) {
      game.damageTexts = game.damageTexts.filter((t) => t.life > 0);
    }

    for (const s of game.shockwaves) {
      const k = Math.max(0, s.life / s.maxLife);
      s.r = s.maxR * (1 - k);
      s.life -= dt;
    }
    if (game.shockwaves.some((s) => s.life <= 0)) {
      game.shockwaves = game.shockwaves.filter((s) => s.life > 0);
    }
  }

  // ---------- main simulation step ----------

  function update(dt) {
    if (!game || game.state !== 'playing') return;

    game.t += dt;

    updatePlayer(dt);
    if (game.state !== 'playing') return;
    if (game.boss && game.boss.hp <= 0) {
      killBoss();
      return;
    }

    updateBossSpawn();
    spawnFromSchedule();

    updateEnemies(dt);
    if (game.state !== 'playing') return;

    updateBoss(dt);
    if (game.state !== 'playing') return;

    updateBullets(dt);
    if (game.state !== 'playing') return;
    if (game.boss && game.boss.hp <= 0) {
      killBoss();
      return;
    }

    updateEnemyBullets(dt);
    if (game.state !== 'playing') return;

    updateGems(dt);
    updateItems(dt);
    cleanupDead();

    if ((game.mode === 'daily' || game.mode === 'weekly') && game.t >= RUN_TIME) {
      endRun('time');
      return;
    }

    checkLevelUp();
  }

  // ---------- results and sharing ----------

  function endRun(reason) {
    if (!game || game.state !== 'playing') return;

    const score = computeScore(reason === 'win' ? 1000 : 0);
    const time = game.mode === 'daily' || game.mode === 'weekly' ? Math.min(game.t, RUN_TIME) : game.t;

    if (reason === 'win') {
      if (game.boss) {
        const b = game.boss;
        game.boss = null;
        spawnBurst(b.x, b.y, COLORS.pink, 36);
        spawnBurst(b.x, b.y, COLORS.yellow, 22);
        game.shockwaves.push({
          x: b.x,
          y: b.y,
          r: 20,
          maxR: 280,
          life: 0.65,
          maxLife: 0.65,
          color: COLORS.yellow,
          width: 6
        });
        game.shake = Math.max(game.shake, 18);
        game.flash = Math.max(game.flash, 0.35);
      }
      game.enemyBullets = [];
    } else if (reason === 'time') {
      game.enemyBullets = [];
      sfx('time');
    }

    const date = game.runDateKey;
    const mode = game.mode;
    let newBest = false;

    if (mode === 'daily') {
      if (save.todayDate !== date) {
        save.todayDate = date;
        save.todayBest = 0;
      }
      if (score > save.todayBest) {
        save.todayBest = score;
        newBest = true;
      }
      if (score > save.best) save.best = score;

      if (save.lastPlayed !== date) {
        if (save.lastPlayed && addDaysKey(date, -1) === save.lastPlayed) {
          save.streak = (save.streak || 0) + 1;
        } else {
          save.streak = 1;
        }
        save.lastPlayed = date;
      } else {
        save.streak = Math.max(1, save.streak || 1);
      }
    } else if (mode === 'weekly') {
      const wk = game.weekKey || weekKey();
      if (save.weeklyKey !== wk) {
        save.weeklyKey = wk;
        save.weeklyBest = 0;
      }
      if (score > (save.weeklyBest || 0)) {
        save.weeklyBest = score;
        newBest = true;
      }
      save.weeklyRuns = (save.weeklyRuns || 0) + 1;
    } else {
      if (score > (save.endlessBest || 0)) {
        save.endlessBest = score;
        newBest = true;
      }
      save.endlessRuns = (save.endlessRuns || 0) + 1;
    }

    save.runs = (save.runs || 0) + 1;
    persist();

    const result = {
      mode,
      reason,
      score,
      time,
      kills: game.kills,
      level: game.level,
      bossKills: game.bossKills || 0,
      newBest,
      todayBest: save.todayDate === date ? save.todayBest : 0,
      best: save.best || 0,
      endlessBest: save.endlessBest || 0,
      weeklyBest: save.weeklyKey === (game.weekKey || weekKey()) ? save.weeklyBest || 0 : 0,
      weekKey: game.weekKey || '',
      affixNames: (game.affixes || []).map((affix) => affix.name),
      dateKey: date,
      characterName: game.player && game.player.characterName ? game.player.characterName : currentCharacter().name,
      weaponName: game.player && game.player.weaponName ? game.player.weaponName : currentWeapon().name,
      runId: game.runId
    };

    game.result = result;
    game.state = 'result';
    resetJoystick();
    syncControlBand();
    el.hud.classList.add('hidden');
    if (el.dashBtn) el.dashBtn.classList.add('hidden');
    el.result.classList.add('hidden');

    if (reason === 'win') sfx('win');
    else if (reason === 'dead') sfx('dead');

    updateHomeUI();

    const rid = game.runId;
    setTimeout(() => {
      if (!game || game.state !== 'result' || game.runId !== rid) return;
      renderResult(result);
      el.result.classList.remove('hidden');
    }, 420);
  }

  function animateCount(node, to, duration) {
    if (!node) return;
    const id = (node._animId || 0) + 1;
    node._animId = id;
    const start = performance.now();
    node.textContent = '0';

    function tick(now) {
      if (node._animId !== id) return;
      const k = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - k, 3);
      node.textContent = fmtNum(Math.round(to * eased));
      if (k < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function renderResult(result) {
    const endless = result.mode === 'endless';
    const weekly = result.mode === 'weekly';
    const win = result.reason === 'win' && !endless;
    const characterSuffix = result.characterName ? ` · 角色 ${result.characterName}${result.weaponName ? ` · ${result.weaponName}` : ''}` : '';

    resetUploadUI();
    el.result.classList.toggle('is-win', win);
    if (endless) {
      el.resultBadge.textContent = (result.bossKills > 0
        ? `无尽模式 · 击败 ${result.bossKills} 个 Boss`
        : '无尽模式') + characterSuffix;
      el.resultTitle.textContent = '无尽结束';
    } else if (weekly) {
      el.resultBadge.textContent = (win ? '每周挑战 · BOSS 已击败' : result.reason === 'dead' ? '每周挑战 · 你倒下了' : '每周挑战 · Boss 还没倒下') + characterSuffix;
      el.resultTitle.textContent = win ? '周赛通关！' : result.reason === 'dead' ? '阵亡' : '时间到';
    } else {
      el.resultBadge.textContent = (win ? 'BOSS 已击败' : result.reason === 'dead' ? '你倒下了' : 'Boss 还没倒下') + characterSuffix;
      el.resultTitle.textContent = win ? '通关！' : result.reason === 'dead' ? '阵亡' : '时间到';
    }
    el.newRecord.textContent = endless ? '无尽新纪录' : weekly ? '本周新纪录' : '今日新纪录';
    el.newRecord.classList.toggle('hidden', !result.newBest);
    el.resultTime.textContent = fmtTime(result.time);
    el.resultKills.textContent = fmtNum(result.kills);
    el.resultLevel.textContent = String(result.level);
    if (endless) {
      el.resultBest.innerHTML = `无尽最高 <b>${fmtNum(result.endlessBest)}</b> · 本局击败 <b>${result.bossKills}</b> 个 Boss`;
    } else if (weekly) {
      const affixText = result.affixNames && result.affixNames.length ? ` · 词缀 <b>${escapeHtml(result.affixNames.join(' + '))}</b>` : '';
      el.resultBest.innerHTML = `本周最佳 <b>${fmtNum(result.weeklyBest)}</b>${affixText}`;
    } else {
      const affixText = result.affixNames && result.affixNames.length ? ` · 今日词缀 <b>${escapeHtml(result.affixNames[0])}</b>` : '';
      el.resultBest.innerHTML = `今日最佳 <b>${fmtNum(result.todayBest)}</b> · 历史最高 <b>${fmtNum(result.best)}</b>${affixText}`;
    }
    el.shareBtn.textContent = '复制战绩';
    animateCount(el.resultScore, result.score, 600);
    el.result.classList.remove('hidden');
  }

  function shareText() {
    const r = game && game.result;
    if (!r) return '';
    let text;
    if (r.mode === 'endless') {
      text = `【每日一局·无尽】存活${fmtTime(r.time)}｜击败${r.bossKills}个Boss｜击杀${r.kills}｜等级${r.level}｜${r.score}分，你能撑多久？`;
    } else if (r.mode === 'weekly') {
      const status = r.reason === 'win' ? '通关' : r.reason === 'dead' ? '阵亡' : '时间到';
      const affix = r.affixNames && r.affixNames.length ? `｜词缀${r.affixNames.join('+')}` : '';
      text = `【每日一局·每周挑战】${weekLabel(r.weekKey)}｜${r.score}分｜${status}${affix}｜存活${fmtTime(r.time)}｜击杀${r.kills}｜等级${r.level}`;
    } else {
      const status = r.reason === 'win' ? '通关' : r.reason === 'dead' ? '阵亡' : '时间到';
      const affix = r.affixNames && r.affixNames.length ? `｜词缀${r.affixNames[0]}` : '';
      text = `【每日一局】${dateLabelShort(r.dateKey)}｜${r.score}分｜${status}${affix}｜存活${fmtTime(r.time)}｜击杀${r.kills}｜等级${r.level}，今天你多少？`;
    }
    if ((location.protocol === 'http:' || location.protocol === 'https:') && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
      text += `\n${location.origin}${location.pathname}`;
    }
    return text;
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.top = '0';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    if (!ok) throw new Error('copy failed');
  }

  function toast(message) {
    el.toast.textContent = message;
    el.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove('show'), 1900);
  }

  async function copyResult() {
    const text = shareText();
    if (!text) return;

    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        copied = true;
      } else {
        fallbackCopy(text);
        copied = true;
      }
    } catch (err) {
      try {
        fallbackCopy(text);
        copied = true;
      } catch (err2) {
        copied = false;
      }
    }

    if (copied) {
      toast('战绩已复制，去群里晒一下吧');
      el.shareBtn.textContent = '已复制 ✓';
      sfx('pick');
      setTimeout(() => {
        if (el.shareBtn) el.shareBtn.textContent = '复制战绩';
      }, 1700);
    } else {
      window.prompt('复制下面这句战绩：', text);
    }
  }

  // ---------- online leaderboard ----------

  async function fetchWithTimeout(url, options = {}, timeoutMs = 12000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(url, { ...options, signal: controller.signal, cache: 'no-store' });
    } finally {
      clearTimeout(timer);
    }
  }

  function leaderboardErrorMessage(error) {
    if (!error) return '排行榜暂时不可用';
    if (error.name === 'AbortError') return '排行榜请求超时，请稍后再试';
    if (error.message && /[\u3400-\u9fff]/.test(error.message)) return error.message;
    return '排行榜暂时连不上，请检查网络后再试';
  }

  async function readLeaderboardResponse(response) {
    let data = null;
    try {
      data = await response.json();
    } catch (err) {
      // Keep the generic message when a proxy returns an HTML error page.
    }
    if (!response.ok || !data || data.ok !== true) {
      throw new Error((data && typeof data.message === 'string' && data.message) || '排行榜暂时不可用，请稍后再试');
    }
    return data;
  }

  async function fetchLeaderboardData(mode) {
    const params = new URLSearchParams({ mode });
    if (mode === 'daily') params.set('date', dateKey());
    else if (mode === 'weekly') params.set('week', weekKey());
    if (save && save.playerId) params.set('playerId', save.playerId);
    const response = await fetchWithTimeout(`${LEADERBOARD_API}?${params.toString()}`, {
      headers: { Accept: 'application/json' }
    });
    return readLeaderboardResponse(response);
  }

  async function submitLeaderboardEntry(entry) {
    const response = await fetchWithTimeout(LEADERBOARD_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(entry)
    });
    return readLeaderboardResponse(response);
  }

  function setLeaderboardTabs(mode) {
    const daily = mode === 'daily';
    const endless = mode === 'endless';
    const weekly = mode === 'weekly';
    el.lbDailyTab.classList.toggle('is-active', daily);
    el.lbEndlessTab.classList.toggle('is-active', endless);
    el.lbWeeklyTab.classList.toggle('is-active', weekly);
    el.lbDailyTab.setAttribute('aria-selected', String(daily));
    el.lbEndlessTab.setAttribute('aria-selected', String(endless));
    el.lbWeeklyTab.setAttribute('aria-selected', String(weekly));
  }

  function renderLeaderboard(data) {
    const mode = data.mode === 'endless' ? 'endless' : data.mode === 'weekly' ? 'weekly' : 'daily';
    leaderboardMode = mode;
    setLeaderboardTabs(mode);

    const total = Number(data.total) || 0;
    const period = mode === 'daily'
      ? (data.date || dateKey())
      : mode === 'weekly'
        ? (data.week || weekKey())
        : '';
    el.lbMeta.textContent = mode === 'daily'
      ? `${dateLabelShort(period)} · 共 ${fmtNum(total)} 人`
      : mode === 'weekly'
        ? `${weekLabel(period)} · 共 ${fmtNum(total)} 人`
        : `共 ${fmtNum(total)} 人上榜`;

    const rows = Array.isArray(data.list) ? data.list : [];
    if (!rows.length) {
      el.lbList.innerHTML = '<div class="lb-empty">还没有人上榜，去当第一个吧。</div>';
    } else {
      el.lbList.innerHTML = rows.map((row) => {
        const rank = Number(row.rank) || 0;
        const rankClass = rank >= 1 && rank <= 3 ? ` rank-${rank}` : '';
        const meClass = row.me ? ' is-me' : '';
        const tags = [];
        if (row.me) tags.push('<span class="lb-tag lb-tag-me">我</span>');
        if ((mode === 'daily' || mode === 'weekly') && row.win) tags.push('<span class="lb-tag">通关</span>');
        const boss = mode === 'endless' && Number(row.bossKills) > 0
          ? ` · Boss ${fmtNum(row.bossKills)}`
          : '';
        return `<div class="lb-row${meClass}${rankClass}">
          <span class="lb-rank">${rank}</span>
          <div class="lb-main">
            <div class="lb-name">${escapeHtml(row.name)}${tags.join('')}</div>
            <div class="lb-sub">Lv ${fmtNum(row.level)} · ${fmtTime(Number(row.time) || 0)} · ${fmtNum(row.kills)} 击杀${boss}</div>
          </div>
          <strong class="lb-score">${fmtNum(row.score)}</strong>
        </div>`;
      }).join('');
    }

    if (data.self) {
      el.lbSelf.innerHTML = `<span>你的排名</span><strong>#${fmtNum(data.self.rank)}</strong><span>${escapeHtml(data.self.name)} · ${fmtNum(data.self.score)} 分</span>`;
    } else {
      el.lbSelf.innerHTML = '<span>还没有你的成绩，打完一局到结算页上传。</span>';
    }
  }

  async function loadLeaderboard() {
    const requestId = ++leaderboardRequest;
    const mode = leaderboardMode;
    setLeaderboardTabs(mode);
    el.lbMeta.textContent = mode === 'daily'
      ? `${dateLabelShort(dateKey())} · 读取中…`
      : mode === 'weekly'
        ? `${weekLabel(weekKey())} · 读取中…`
        : '读取中…';
    el.lbList.innerHTML = '<div class="lb-empty">正在读取榜单…</div>';
    el.lbSelf.innerHTML = '';
    el.lbRefreshBtn.disabled = true;

    try {
      const data = await fetchLeaderboardData(mode);
      if (requestId !== leaderboardRequest) return;
      renderLeaderboard(data);
    } catch (error) {
      if (requestId !== leaderboardRequest) return;
      el.lbMeta.textContent = '加载失败';
      el.lbList.innerHTML = `<div class="lb-empty lb-empty-error">${escapeHtml(leaderboardErrorMessage(error))}</div>`;
      el.lbSelf.innerHTML = '';
    } finally {
      if (requestId === leaderboardRequest) el.lbRefreshBtn.disabled = false;
    }
  }

  function openLeaderboard(mode) {
    leaderboardMode = mode === 'endless' ? 'endless' : mode === 'weekly' ? 'weekly' : 'daily';
    el.leaderboard.classList.remove('hidden');
    loadLeaderboard();
    sfx('click');
  }

  function closeLeaderboard() {
    el.leaderboard.classList.add('hidden');
    leaderboardRequest += 1;
  }

  function resetUploadUI() {
    uploadRequest += 1;
    uploadBusy = false;
    if (el.uploadName) {
      el.uploadName.value = save && save.playerName ? save.playerName : '';
      el.uploadName.disabled = false;
    }
    if (el.uploadScoreBtn) {
      el.uploadScoreBtn.disabled = false;
      el.uploadScoreBtn.textContent = '上传成绩';
      el.uploadStatus.textContent = '';
      el.uploadStatus.classList.remove('is-error', 'is-ok');
    }
  }

  async function uploadScore() {
    if (uploadBusy || !game || !game.result) return;
    if (!save || !save.playerId) ensurePlayerIdentity();
    if (!save || !save.playerId) return;

    const result = game.result;
    const name = cleanNickname(el.uploadName.value, save.playerName || '匿名玩家');
    el.uploadName.value = name;
    if (save.playerName !== name) {
      save.playerName = name;
      persist();
    }

    const requestId = ++uploadRequest;
    uploadBusy = true;
    el.uploadScoreBtn.disabled = true;
    el.uploadScoreBtn.textContent = '上传中…';
    el.uploadStatus.textContent = '正在上传成绩…';
    el.uploadStatus.classList.remove('is-error', 'is-ok');

    const payload = {
      playerId: save.playerId,
      name,
      mode: result.mode,
      score: result.score,
      time: result.time,
      kills: result.kills,
      level: result.level,
      bossKills: result.bossKills,
      win: result.reason === 'win'
    };
    if (result.mode === 'daily') payload.date = result.dateKey;
    else if (result.mode === 'weekly') payload.week = result.weekKey;

    try {
      const data = await submitLeaderboardEntry(payload);
      if (requestId !== uploadRequest) return;
      uploadBusy = false;
      el.uploadScoreBtn.disabled = true;
      el.uploadScoreBtn.textContent = '已上传';
      el.uploadName.disabled = true;
      const rank = data.self ? ` · 当前第 ${fmtNum(data.self.rank)} 名` : '';
      if (data.improved) {
        el.uploadStatus.textContent = `已上传到排行榜${rank}`;
      } else if (data.updated) {
        el.uploadStatus.textContent = `昵称已更新，最好成绩保持不变${rank}`;
      } else {
        el.uploadStatus.textContent = `这次没有超过你的最好成绩${rank}`;
      }
      el.uploadStatus.classList.add('is-ok');
      sfx('pick');
    } catch (error) {
      if (requestId !== uploadRequest) return;
      uploadBusy = false;
      el.uploadScoreBtn.disabled = false;
      el.uploadScoreBtn.textContent = '重试上传';
      el.uploadStatus.textContent = leaderboardErrorMessage(error);
      el.uploadStatus.classList.add('is-error');
    }
  }

  // ---------- pause stats and codex ----------

  function modeName(mode) {
    if (mode === 'endless') return '无尽模式';
    if (mode === 'weekly') return '每周挑战';
    return '每日挑战';
  }

  function updatePauseStats() {
    if (!el.pauseStats || !game || !game.player) return;
    const p = game.player;
    const spreadBullets = (p.spread || 0) * 2;
    const fanBullets = game.evolutions && game.evolutions.fan ? 2 : 0;
    const volley = (p.multishot || 1) + spreadBullets * 0.65 + fanBullets * 0.8;
    const critFactor = 1 + (p.crit || 0) * ((p.critMul || 2) - 1);
    const interval = Math.max(0.05, p.fireInterval * (p.rapidT > 0 ? 0.5 : 1) * (p.rangerT > 0 ? 0.8 : 1));
    const dps = Math.max(0, p.damage * volley * critFactor / interval);
    const affixText = (game.affixes || []).map((affix) => affix.name).join(' + ') || '无';
    const activeEvolutions = EVOLUTIONS.filter((evolution) => game.evolutions && game.evolutions[evolution.id]);
    const evolutionText = activeEvolutions.length
      ? activeEvolutions.map((evolution) => evolution.name).join(' / ')
      : '尚未解锁';
    const bossText = game.mode === 'endless'
      ? `${game.boss ? `${game.boss.kindName || '环形'} ` : ''}${fmtNum(game.bossKills || 0)} 杀`
      : game.boss ? (game.boss.kindName || '环形') : '未出现';
    const rows = [
      ['模式', modeName(game.mode)],
      ['角色', p.characterName || currentCharacter().name],
      ['特性', currentCharacter().passive || '无'],
      ['武器', p.weaponName || currentWeapon().name],
      ['时间', fmtTime(game.t)],
      ['击杀', fmtNum(game.kills)],
      ['等级', `Lv ${game.level}`],
      ['Boss', bossText],
      ['DPS', fmtNum(dps)],
      ['血量', `${Math.ceil(p.hp)}/${Math.ceil(p.maxHp)}`],
      ['伤害', fmtNum(p.damage)],
      ['射速', `${(1 / interval).toFixed(1)}/s`],
      ['暴击', `${Math.round((p.crit || 0) * 100)}% × ${(p.critMul || 2).toFixed(1)}`],
      ['护甲', `${Math.round((p.armor || 0) * 100)}%`],
      ['闪避', p.dashCd > 0.001 ? `${p.dashCd.toFixed(1)}s` : '就绪']
    ];
    let buffText = '';
    if (game.mode === 'endless') {
      rows.splice(1, 0, ['威胁', `Lv ${threatLevelAt(game.t)}`]);
      const buff = ENDLESS_BUFFS.find((item) => item.id === game.endlessBuff);
      buffText = buff ? `${buff.name} ${buff.desc} · ${Math.ceil(game.endlessBuffT)}s` : '无';
    }
    el.pauseStats.innerHTML = rows.map(([label, value]) => (
      `<div class="pause-stat"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong></div>`
    )).join('')
      + (buffText ? `<div class="pause-stat wide"><span>祝福</span><strong>${escapeHtml(buffText)}</strong></div>` : '')
      + `<div class="pause-stat wide"><span>词缀</span><strong>${escapeHtml(affixText)}</strong></div>`
      + `<div class="pause-stat wide"><span>组合</span><strong>${escapeHtml(evolutionText)}</strong></div>`;

    if (el.pauseSkills) {
      const owned = UPGRADES.filter((def) => (game.upgrades[def.id] || 0) > 0);
      if (el.pauseSkillCount) el.pauseSkillCount.textContent = `${owned.length} 项`;
      el.pauseSkills.innerHTML = owned.length
        ? owned.map((def) => {
          const level = game.upgrades[def.id] || 0;
          const maxLabel = Number.isFinite(def.max) ? def.max : '∞';
          const effect = currentUpgradeEffect(def.id);
          return `<div class="pause-skill">
            <div class="pause-skill-head"><span class="pause-skill-name">${escapeHtml(def.icon)} ${escapeHtml(def.name)}</span><span class="pause-skill-level">Lv ${level}/${maxLabel}</span></div>
            <div class="pause-skill-effect">${escapeHtml(effect)}</div>
          </div>`;
        }).join('')
        : '<div class="pause-skills-empty">本局还没有选择强化</div>';
    }
  }

  function codexTabs() {
    if (!el.codexTabs || typeof el.codexTabs.querySelectorAll !== 'function') return [];
    return Array.from(el.codexTabs.querySelectorAll('[data-codex-tab]'));
  }

  function renderCodex(tab) {
    if (!el.codexBody) return;
    codexTab = ['upgrades', 'evolutions', 'enemies', 'bosses', 'items', 'affixes'].includes(tab) ? tab : 'upgrades';
    codexTabs().forEach((button) => button.classList.toggle('is-active', button.dataset.codexTab === codexTab));

    let html = '';
    if (codexTab === 'upgrades') {
      const buffNames = ENDLESS_BUFFS.map((buff) => buff.name).join(' / ');
      html += `<div class="codex-card"><p class="codex-meta">共 ${UPGRADES.length} 种强化，另有 4 种即时补给。每次升级从 4 项中选择一项；角色会带初始强化，无尽模式还会每 90 秒轮换星域祝福（${buffNames}）。</p></div>`;
      for (const def of [...UPGRADES, ...FALLBACKS]) {
        const maxLabel = def.fallback ? '兜底' : Number.isFinite(def.max) ? `${def.max} 级` : '无限';
        const scope = def.fallback ? '即时' : def.endlessOnly ? '无尽专属' : '通用';
        html += `<div class="codex-card"><h3>${escapeHtml(def.name)}<span>${scope} · ${maxLabel}</span></h3><p>${escapeHtml(def.desc)}</p></div>`;
      }
    } else if (codexTab === 'evolutions') {
      html += '<div class="codex-card"><p class="codex-meta">达到条件自动进化，立即生效。每个组合每局只能触发一次。</p></div>';
      for (const evolution of EVOLUTIONS) {
        const needText = Object.entries(evolution.need).map(([id, level]) => {
          const def = getUpgradeDef(id);
          return `${def ? def.name : id} ${level}级`;
        }).join(' + ');
        html += `<div class="codex-card"><h3>${evolution.icon || '◆'} ${escapeHtml(evolution.name)}<span>组合进化</span></h3><p>${escapeHtml(evolution.desc)}</p><div class="codex-meta">条件：${escapeHtml(needText)}</div></div>`;
      }
    } else if (codexTab === 'enemies') {
      html += '<div class="codex-card"><p class="codex-meta">以下为 0 秒、无威胁、非精英时的基础值；实际战斗会受时间、词缀、威胁和精英加成。</p></div>';
      for (const [kind, base] of Object.entries(ENEMY_TYPES)) {
        const guide = ENEMY_GUIDES[kind] || { name: kind, desc: '' };
        const meta = `HP ${base.hp} · 速度 ${base.speed} · 碰撞 ${base.contact} · 经验 ${base.xp}${base.armor ? ` · 护甲 ${Math.round(base.armor * 100)}%` : ''}`;
        html += `<div class="codex-card"><h3>${escapeHtml(guide.name)}<span>普通敌人</span></h3><p>${escapeHtml(guide.desc)}</p><div class="codex-meta">${escapeHtml(meta)}</div></div>`;
      }
      for (const elite of ELITES) {
        html += `<div class="codex-card"><h3>精英 · ${escapeHtml(elite.name)}<span>威胁 2 级起</span></h3><p>${escapeHtml(elite.desc)}</p><div class="codex-meta">外圈颜色会提示精英类型；掉落道具概率 ×1.6。</div></div>`;
      }
    } else if (codexTab === 'bosses') {
      html += '<div class="codex-card"><p class="codex-meta">Boss 按击败数量轮换：环形 → 召唤 → 扇射 → 装甲 → 环形……；血量减半进入二阶段。</p></div>';
      for (const kind of BOSS_KINDS) {
        html += `<div class="codex-card"><h3>${escapeHtml(kind.name)} Boss<span>Boss 类型</span></h3><p>${escapeHtml(kind.desc)}</p><div class="codex-meta">登场时会有大范围冲击波，存在期间普通刷怪暂停。</div></div>`;
      }
    } else if (codexTab === 'items') {
      html += '<div class="codex-card"><p class="codex-meta">无尽模式专属。Boss 必掉一个，精英掉落率更高。</p></div>';
      for (const [id, def] of Object.entries(ITEMS)) {
        html += `<div class="codex-card"><h3>${def.icon || '◆'} ${escapeHtml(def.name)}<span>道具</span></h3><p>${escapeHtml(ITEM_GUIDES[id] || '')}</p></div>`;
      }
    } else if (codexTab === 'affixes') {
      html += '<div class="codex-card"><p class="codex-meta">每日挑战带 1 个词缀，每周挑战带 2 个；同一期内所有玩家相同。</p></div>';
      for (const affix of AFFIXES) {
        html += `<div class="codex-card"><h3>${escapeHtml(affix.name)}<span>词缀</span></h3><p>${escapeHtml(affix.desc)}</p></div>`;
      }
    }
    el.codexBody.innerHTML = html;
  }

  function openCodex(tab) {
    if (!el.codex) return;
    if (tab) codexTab = tab;
    el.codex.classList.remove('hidden');
    renderCodex(codexTab);
    sfx('click');
  }

  function closeCodex() {
    if (el.codex) el.codex.classList.add('hidden');
  }

  // ---------- drawing ----------

  function makeStars() {
    stars.length = 0;
    for (let i = 0; i < 95; i++) {
      stars.push({
        x: Math.random(),
        y: Math.random(),
        size: 0.5 + Math.random() * 1.6,
        speed: 0.0015 + Math.random() * 0.012,
        twinkle: 0.5 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
        color: Math.random() < 0.18 ? '#ff9ac2' : Math.random() < 0.35 ? '#a7d8ff' : '#ffffff'
      });
    }
  }

  function drawBackground() {
    const grad = ctx.createRadialGradient(W * 0.5, H * 0.28, 10, W * 0.5, H * 0.55, Math.max(W, H) * 0.78);
    grad.addColorStop(0, '#0d1a3a');
    grad.addColorStop(0.55, '#070c1d');
    grad.addColorStop(1, '#03050d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.translate(W * 0.5, H * 0.34);
    ctx.rotate(bgTime * 0.02);
    ctx.strokeStyle = 'rgba(66, 245, 255, 0.045)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i++) {
      ctx.beginPath();
      ctx.arc(0, 0, 80 + i * 55, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    for (const s of stars) {
      const y = (((s.y + bgTime * s.speed) % 1) + 1) % 1;
      const alpha = 0.18 + 0.42 * (0.5 + 0.5 * Math.sin(bgTime * s.twinkle + s.phase));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(s.x * W, y * H, s.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    const vignette = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.78);
    vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vignette.addColorStop(1, 'rgba(0, 0, 0, 0.35)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, W, H);
  }

  function drawGems() {
    for (const g of game.gems) {
      if (g.dead) continue;
      const alpha = g.age > 24 ? Math.max(0, 1 - (g.age - 24) / 6) : 1;
      const color = g.value >= 20 ? COLORS.yellow : g.value >= 2 ? COLORS.cyan : COLORS.green;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(g.x, g.y + Math.sin(bgTime * 4 + g.x * 0.1) * 2);
      ctx.rotate(bgTime * 1.5 + g.x);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, -g.r);
      ctx.lineTo(g.r * 0.72, 0);
      ctx.lineTo(0, g.r);
      ctx.lineTo(-g.r * 0.72, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  function drawItems() {
    for (const item of game.items) {
      if (item.dead) continue;
      const def = ITEMS[item.kind];
      if (!def) continue;
      const alpha = item.age > 24 ? Math.max(0, 1 - (item.age - 24) / 6) : 1;
      const y = item.y + Math.sin(bgTime * 3 + item.x * 0.07) * 3;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(item.x, y);

      const pulse = 1 + Math.sin(bgTime * 5 + item.x) * 0.08;
      ctx.globalCompositeOperation = 'lighter';
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 26 * pulse);
      glow.addColorStop(0, def.color);
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.globalAlpha = 0.24 * alpha;
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 26 * pulse, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(5, 8, 20, 0.88)';
      ctx.strokeStyle = def.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = def.color;
      ctx.font = '700 15px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(def.icon, 0, 1);
      ctx.restore();
    }
  }

  function drawShockwaves() {
    for (const s of game.shockwaves) {
      const k = Math.max(0, s.life / s.maxLife);
      if (s.r <= 0) continue;
      ctx.save();
      ctx.globalAlpha = k * 0.7;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = Math.max(1, s.width * k);
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawEnemies() {
    const p = game.player;
    for (const e of game.enemies) {
      if (e.dead) continue;
      const aim = p ? Math.atan2(p.y - e.y, p.x - e.x) : 0;
      const spawnScale = 1 - Math.min(1, e.grace / 0.35) * 0.4;
      const alpha = e.grace > 0 ? 0.55 : 1;

      if (e.kind === 'charger' && e.state === 'wind') {
        const tx = e.x + Math.cos(e.aimAngle) * 420;
        const ty = e.y + Math.sin(e.aimAngle) * 420;
        ctx.save();
        ctx.globalAlpha = 0.42;
        ctx.strokeStyle = COLORS.yellow;
        ctx.lineWidth = 2;
        ctx.setLineDash([9, 9]);
        ctx.beginPath();
        ctx.moveTo(e.x, e.y);
        ctx.lineTo(tx, ty);
        ctx.stroke();
        ctx.restore();
      }

      if (e.kind === 'bomber' && e.fuse >= 0) {
        ctx.save();
        ctx.globalAlpha = 0.22 + 0.14 * Math.sin(bgTime * 18);
        ctx.strokeStyle = COLORS.orange;
        ctx.lineWidth = 2;
        ctx.setLineDash([7, 7]);
        ctx.beginPath();
        ctx.arc(e.x, e.y, 95, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.scale(spawnScale, spawnScale);
      ctx.globalAlpha = alpha;

      if (e.kind === 'chaser' || e.kind === 'spawnling') {
        ctx.rotate(aim);
        ctx.fillStyle = e.flash > 0 ? '#ffffff' : e.color;
        ctx.beginPath();
        ctx.moveTo(e.r * 1.2, 0);
        ctx.lineTo(-e.r * 0.8, -e.r * 0.85);
        ctx.lineTo(-e.r * 0.45, 0);
        ctx.lineTo(-e.r * 0.8, e.r * 0.85);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.35)';
        ctx.lineWidth = 1;
        ctx.stroke();
      } else if (e.kind === 'charger') {
        ctx.rotate(aim);
        ctx.fillStyle = e.flash > 0 ? '#ffffff' : e.color;
        ctx.beginPath();
        ctx.moveTo(e.r * 1.35, 0);
        ctx.lineTo(0, -e.r);
        ctx.lineTo(-e.r * 1.35, 0);
        ctx.lineTo(0, e.r);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = e.state === 'wind' ? '#ffffff' : 'rgba(255,255,255,0.45)';
        ctx.lineWidth = e.state === 'wind' ? 2 : 1;
        ctx.stroke();
        if (e.state === 'dash') {
          ctx.globalAlpha = alpha * 0.35;
          ctx.fillStyle = COLORS.yellow;
          ctx.beginPath();
          ctx.arc(-e.r * 1.4, 0, e.r * 0.7, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (e.kind === 'shooter') {
        ctx.rotate(bgTime * 0.6);
        ctx.fillStyle = e.flash > 0 ? '#ffffff' : e.color;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI * 2) / 6;
          const px = Math.cos(a) * e.r;
          const py = Math.sin(a) * e.r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.4)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = 'rgba(5, 10, 25, 0.6)';
        ctx.beginPath();
        ctx.arc(0, 0, e.r * 0.42, 0, Math.PI * 2);
        ctx.fill();
      } else if (e.kind === 'splitter') {
        ctx.rotate(bgTime * 0.45);
        ctx.fillStyle = e.flash > 0 ? '#ffffff' : e.color;
        ctx.beginPath();
        ctx.moveTo(0, -e.r);
        ctx.lineTo(e.r, 0);
        ctx.lineTo(0, e.r);
        ctx.lineTo(-e.r, 0);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = 'rgba(5, 10, 25, 0.55)';
        ctx.beginPath();
        ctx.arc(0, 0, e.r * 0.38, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = e.color;
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.arc(side * e.r * 0.58, 0, e.r * 0.17, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (e.kind === 'bomber') {
        const pulse = e.fuse >= 0 ? 0.5 + 0.5 * Math.sin(bgTime * 30) : 0;
        ctx.rotate(bgTime * 0.7);
        ctx.fillStyle = e.flash > 0
          ? '#ffffff'
          : e.fuse >= 0
            ? `rgba(255, 122, 69, ${0.65 + 0.35 * pulse})`
            : e.color;
        ctx.beginPath();
        ctx.arc(0, 0, e.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = e.fuse >= 0 ? '#ffffff' : 'rgba(255,255,255,0.4)';
        ctx.lineWidth = e.fuse >= 0 ? 2 : 1;
        ctx.stroke();
        ctx.fillStyle = '#fff2d9';
        ctx.beginPath();
        ctx.arc(e.r * 0.38, -e.r * 0.5, 2.2 + pulse * 1.6, 0, Math.PI * 2);
        ctx.fill();
      } else if (e.kind === 'tank') {
        ctx.rotate(bgTime * 0.2);
        ctx.fillStyle = e.flash > 0 ? '#ffffff' : 'rgba(46, 35, 86, 0.92)';
        ctx.strokeStyle = e.flash > 0 ? '#ffffff' : e.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI * 2) / 8;
          const px = Math.cos(a) * e.r * 1.05;
          const py = Math.sin(a) * e.r * 1.05;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.strokeStyle = 'rgba(255,255,255,0.32)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI * 2) / 6;
          const px = Math.cos(a) * e.r * 0.58;
          const py = Math.sin(a) * e.r * 0.58;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();

        ctx.fillStyle = e.color;
        ctx.beginPath();
        ctx.arc(0, 0, e.r * 0.18, 0, Math.PI * 2);
        ctx.fill();
      }

      if (e.slowT > 0) {
        ctx.save();
        ctx.globalAlpha = alpha * 0.55;
        ctx.strokeStyle = '#7be4ff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, e.r + 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      if (e.elite) {
        ctx.save();
        ctx.globalAlpha = alpha * 0.9;
        ctx.strokeStyle = e.elite === 'swift'
          ? COLORS.yellow
          : e.elite === 'armored'
            ? '#9fb4ff'
            : COLORS.orange;
        ctx.lineWidth = 2;
        ctx.setLineDash(e.elite === 'armored' ? [4, 3] : []);
        ctx.beginPath();
        ctx.arc(0, 0, e.r + 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
    }
  }

  function drawBoss() {
    const b = game.boss;
    if (!b) return;
    const tier = b.tier || 0;
    const tierColor = b.kindColor || (tier % 2 === 0 ? COLORS.pink : '#c084fc');
    const main = b.flash > 0 ? '#ffffff' : b.phase2 ? '#ffb84d' : tierColor;

    if (b.state === 'wind') {
      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = tierColor;
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 10]);
      ctx.beginPath();
      ctx.moveTo(b.x, b.y);
      ctx.lineTo(b.x + Math.cos(b.aimAngle) * 600, b.y + Math.sin(b.aimAngle) * 600);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    const glow = ctx.createRadialGradient(b.x, b.y, 5, b.x, b.y, b.r * 2.8);
    glow.addColorStop(0, b.phase2 ? 'rgba(255, 209, 102, 0.26)' : tier % 2 === 0 ? 'rgba(255, 61, 139, 0.24)' : 'rgba(192, 132, 252, 0.24)');
    glow.addColorStop(1, 'rgba(255, 61, 139, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r * 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(bgTime * 0.35);
    ctx.fillStyle = 'rgba(48, 9, 35, 0.92)';
    ctx.strokeStyle = main;
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI * 2) / 8;
      const px = Math.cos(a) * b.r;
      const py = Math.sin(a) * b.r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.rotate(-bgTime * 0.65);
    ctx.strokeStyle = b.phase2
      ? 'rgba(255, 209, 102, 0.75)'
      : tier % 2 === 0
        ? 'rgba(255, 61, 139, 0.7)'
        : 'rgba(192, 132, 252, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI * 2) / 6;
      const px = Math.cos(a) * b.r * 0.62;
      const py = Math.sin(a) * b.r * 0.62;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.fillStyle = b.phase2 ? COLORS.yellow : tierColor;
    ctx.beginPath();
    ctx.arc(b.x, b.y, 8 + Math.sin(bgTime * 5) * 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(b.x, b.y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (b.slowT > 0) {
      ctx.save();
      ctx.globalAlpha = 0.5;
      ctx.strokeStyle = '#7be4ff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r + 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawPlayer() {
    const p = game.player;
    if (!p || p.dead) return;
    const color = p.characterColor || COLORS.cyan;
    const shape = p.characterShape || 'nova';

    for (let i = p.trail.length - 1; i >= 0; i--) {
      const tr = p.trail[i];
      ctx.save();
      ctx.globalAlpha = (1 - i / p.trail.length) * 0.16;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(tr.x, tr.y, p.r * 0.75, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const glow = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, 34);
    glow.addColorStop(0, colorWithAlpha(color, 0.3));
    glow.addColorStop(1, colorWithAlpha(color, 0));
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(game.aimAngle);
    if (p.invuln > 0) {
      ctx.globalAlpha = 0.38 + 0.62 * Math.abs(Math.sin(game.t * 42));
    }
    ctx.fillStyle = color;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (shape === 'ranger') {
      ctx.moveTo(p.r * 1.75, 0);
      ctx.lineTo(-p.r * 0.9, -p.r * 0.95);
      ctx.lineTo(-p.r * 0.35, 0);
      ctx.lineTo(-p.r * 0.9, p.r * 0.95);
    } else if (shape === 'bulwark') {
      ctx.moveTo(p.r * 1.15, 0);
      ctx.lineTo(p.r * 0.55, -p.r * 0.95);
      ctx.lineTo(-p.r * 0.8, -p.r * 0.95);
      ctx.lineTo(-p.r * 1.15, 0);
      ctx.lineTo(-p.r * 0.8, p.r * 0.95);
      ctx.lineTo(p.r * 0.55, p.r * 0.95);
    } else if (shape === 'gunner') {
      ctx.moveTo(p.r * 1.2, 0);
      ctx.lineTo(p.r * 0.025, -p.r);
      ctx.lineTo(-p.r * 1.1, 0);
      ctx.lineTo(p.r * 0.025, p.r);
    } else {
      ctx.moveTo(p.r * 1.55, 0);
      ctx.lineTo(-p.r, -p.r * 0.85);
      ctx.lineTo(-p.r * 0.45, 0);
      ctx.lineTo(-p.r, p.r * 0.85);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (shape === 'gunner') {
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(p.r * 0.8, 0);
      ctx.lineTo(p.r * 1.72, 0);
      ctx.stroke();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(p.r * 0.15, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (p.invuln > 0) {
      ctx.save();
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r + 9 + Math.sin(game.t * 20) * 2, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (p.shield > 0) {
      for (let i = 0; i < p.shield; i++) {
        ctx.save();
        ctx.globalAlpha = 0.35 + 0.16 * Math.sin(bgTime * 4 + i);
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r + 8 + i * 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  function drawBullets() {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const b of game.bullets) {
      if (b.dead) continue;
      const color = b.crit ? COLORS.yellow : (b.color || COLORS.cyan);
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.22;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(b.x - b.vx * 0.018, b.y - b.vy * 0.018);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawEnemyBullets() {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const b of game.enemyBullets) {
      if (b.dead) continue;
      const color = '#ff5b9d';
      ctx.fillStyle = color;
      ctx.globalAlpha = 0.2;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe3ef';
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawParticles() {
    for (const p of game.particles) {
      const k = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = k * 0.85;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (0.5 + k * 0.5), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawDamageTexts() {
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const t of game.damageTexts) {
      const k = Math.max(0, t.life / t.maxLife);
      ctx.globalAlpha = k;
      ctx.font = `700 ${t.size}px "PingFang SC", "Microsoft YaHei", system-ui, sans-serif`;
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.restore();
  }

  function drawHint() {
    if (game.state !== 'playing' || game.t > 4) return;
    const alpha = Math.min(1, game.t / 0.4) * Math.min(1, (4 - game.t) / 1.2);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = '600 14px "PingFang SC", "Microsoft YaHei", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const band = el.app.classList.contains('play-band');
    const text = band ? '左下闪避 · 右下移动 · 自动射击' : '拖动屏幕移动 · 自动射击';
    const y = H - 62;
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.strokeText(text, W / 2, y);
    ctx.fillStyle = '#dff8ff';
    ctx.fillText(text, W / 2, y);
    ctx.restore();
  }

  function drawJoystick() {
    if (!game || game.state !== 'playing') return;
    const j = game.joystick;
    if (!j.active) return;
    ctx.save();
    ctx.globalAlpha = 0.22;
    ctx.strokeStyle = COLORS.cyan;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(j.ox, j.oy, JOY_RADIUS, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.06;
    ctx.fillStyle = COLORS.cyan;
    ctx.fill();
    ctx.globalAlpha = 0.24;
    ctx.fillStyle = COLORS.cyan;
    ctx.beginPath();
    ctx.arc(j.ox + j.dx, j.oy + j.dy, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.75;
    ctx.strokeStyle = COLORS.cyan;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(j.ox + j.dx, j.oy + j.dy, 18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawLowHp() {
    const p = game.player;
    if (!p || p.dead || p.hp <= 0 || p.hp / p.maxHp >= 0.3) return;
    ctx.save();
    const pulse = 0.12 + 0.06 * Math.sin(bgTime * 6);
    const grad = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.32, W / 2, H / 2, Math.max(W, H) * 0.72);
    grad.addColorStop(0, 'rgba(255, 40, 80, 0)');
    grad.addColorStop(1, `rgba(255, 40, 80, ${pulse})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  function drawFlash() {
    if (game.flash <= 0) return;
    ctx.save();
    ctx.fillStyle = `rgba(255, 50, 90, ${Math.min(0.35, game.flash * 0.8)})`;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }

  function drawWorld() {
    drawGems();
    drawItems();
    drawShockwaves();
    drawEnemies();
    drawBoss();
    drawPlayer();
    drawBullets();
    drawEnemyBullets();
    drawParticles();
    drawDamageTexts();
    drawHint();
  }

  function render() {
    if (!ctx || !game) return;
    ctx.setTransform(DPR * scale, 0, 0, DPR * scale, 0, 0);
    ctx.clearRect(0, 0, W, H);
    drawBackground();

    if (game.state !== 'home') {
      ctx.save();
      if (game.shake > 0.1) {
        ctx.translate((Math.random() * 2 - 1) * game.shake, (Math.random() * 2 - 1) * game.shake);
      }
      drawWorld();
      ctx.restore();

      if (game.state === 'playing' && !el.app.classList.contains('play-band')) drawJoystick();
      drawLowHp();
      drawFlash();
    }

    if (game.player && (game.state === 'playing' || game.state === 'upgrade' || game.state === 'paused')) {
      updateHUD();
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (window.__coopLobbyOpen && game && game.state === 'home') {
      last = now;
      acc = 0;
      return;
    }
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    bgTime += dt;

    if (game && game.state === 'playing') {
      acc += dt;
      let steps = 0;
      while (acc >= STEP && steps < 8) {
        update(STEP);
        acc -= STEP;
        steps += 1;
        if (game.state !== 'playing') break;
      }
      if (steps >= 8) acc = 0;
    } else {
      acc = 0;
    }

    if (game && game.state !== 'paused') {
      updateEffects(dt);
    }
    render();
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    const cw = Math.round(rect.width * DPR);
    const ch = Math.round(rect.height * DPR);
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    scale = rect.width / LOGIC_W;
    W = LOGIC_W;
    H = rect.height / scale;

    if (game && game.player) {
      const top = Math.min(96, H * 0.3);
      game.player.x = clamp(game.player.x, game.player.r + 8, W - game.player.r - 8);
      game.player.y = clamp(game.player.y, top, H - game.player.r - 10);
    }
  }

  // ---------- events ----------

  function bindEvents() {
    el.startBtn.addEventListener('click', () => startRun(homeMode));
    el.modeDailyBtn.addEventListener('click', () => setHomeMode('daily'));
    el.modeWeeklyBtn.addEventListener('click', () => setHomeMode('weekly'));
    el.modeEndlessBtn.addEventListener('click', () => setHomeMode('endless'));
    el.helpBtn.addEventListener('click', openHelp);
    el.closeHelpBtn.addEventListener('click', closeHelp);
    el.homeCodexBtn.addEventListener('click', () => openCodex('upgrades'));
    el.characterBtn.addEventListener('click', openCharacters);
    el.closeCharactersBtn.addEventListener('click', closeCharacters);
    el.charactersCloseBtn.addEventListener('click', closeCharacters);
    el.characterList.addEventListener('click', (event) => {
      const button = event.target && event.target.closest ? event.target.closest('[data-character]') : null;
      if (button) selectCharacter(button.dataset.character);
    });
    el.weaponList.addEventListener('click', (event) => {
      const button = event.target && event.target.closest ? event.target.closest('[data-weapon]') : null;
      if (button) selectWeapon(button.dataset.weapon);
    });
    el.loadoutCharactersTab.addEventListener('click', () => setLoadoutTab('characters'));
    el.loadoutWeaponsTab.addEventListener('click', () => setLoadoutTab('weapons'));
    el.helpCodexBtn.addEventListener('click', () => openCodex('upgrades'));
    el.pauseCodexBtn.addEventListener('click', () => openCodex('upgrades'));
    el.controlModeBtn.addEventListener('click', toggleControlMode);
    el.closeCodexBtn.addEventListener('click', closeCodex);
    el.codexCloseBtn.addEventListener('click', closeCodex);
    el.codexTabs.addEventListener('click', (event) => {
      const button = event.target && event.target.closest ? event.target.closest('[data-codex-tab]') : null;
      if (button) renderCodex(button.dataset.codexTab);
    });
    el.leaderboardBtn.addEventListener('click', () => openLeaderboard('daily'));
    el.closeLeaderboardBtn.addEventListener('click', closeLeaderboard);
    el.lbCloseBtn.addEventListener('click', closeLeaderboard);
    el.lbRefreshBtn.addEventListener('click', loadLeaderboard);
    el.lbDailyTab.addEventListener('click', () => {
      leaderboardMode = 'daily';
      loadLeaderboard();
    });
    el.lbEndlessTab.addEventListener('click', () => {
      leaderboardMode = 'endless';
      loadLeaderboard();
    });
    el.lbWeeklyTab.addEventListener('click', () => {
      leaderboardMode = 'weekly';
      loadLeaderboard();
    });
    el.resultLeaderboardBtn.addEventListener('click', () => {
      const mode = game && game.result && game.result.mode === 'weekly'
        ? 'weekly'
        : game && game.result && game.result.mode === 'endless'
          ? 'endless'
          : 'daily';
      openLeaderboard(mode);
    });
    el.uploadScoreBtn.addEventListener('click', uploadScore);
    el.uploadName.addEventListener('keydown', (event) => {
      if (event.code === 'Enter') {
        event.preventDefault();
        uploadScore();
      }
    });
    el.homeMuteBtn.addEventListener('click', toggleMute);
    el.muteBtn.addEventListener('click', toggleMute);
    el.pauseBtn.addEventListener('click', togglePause);
    el.resumeBtn.addEventListener('click', resumeGame);
    el.restartPauseBtn.addEventListener('click', () => {
      const mode = game ? game.mode : 'daily';
      el.pause.classList.add('hidden');
      startRun(mode);
    });
    el.homePauseBtn.addEventListener('click', showHome);
    el.againBtn.addEventListener('click', () => startRun(game ? game.mode : 'daily'));
    el.shareBtn.addEventListener('click', copyResult);
    el.homeResultBtn.addEventListener('click', showHome);

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);
    canvas.addEventListener('lostpointercapture', onPointerUp);
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());

    el.joystickZone.addEventListener('pointerdown', onBandJoystickDown);
    el.joystickZone.addEventListener('pointermove', onBandJoystickMove);
    el.joystickZone.addEventListener('pointerup', onBandJoystickUp);
    el.joystickZone.addEventListener('pointercancel', onBandJoystickUp);
    el.joystickZone.addEventListener('lostpointercapture', onBandJoystickUp);
    el.joystickZone.addEventListener('contextmenu', (e) => e.preventDefault());

    el.dashBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      dash();
    });
    el.dashBtn.addEventListener('click', (e) => {
      e.preventDefault();
      dash();
    });
    el.dashBtn.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
    el.dashBtn.addEventListener('touchend', (e) => e.preventDefault(), { passive: false });
    el.dashBtn.addEventListener('dblclick', (e) => e.preventDefault());

    const moveKeys = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);
    window.addEventListener('keydown', (e) => {
      ensureAudio();
      if (moveKeys.has(e.code)) {
        if (game && game.state === 'playing') e.preventDefault();
        if (game) game.keys[e.code] = true;
      }

      if (!game) return;
      if ((e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') && game.state === 'playing' && !e.repeat) {
        e.preventDefault();
        dash();
        return;
      }
      if (game.state === 'upgrade' && !e.repeat) {
        if (e.code === 'Digit1' || e.code === 'Numpad1') {
          e.preventDefault();
          chooseUpgrade(0);
        } else if (e.code === 'Digit2' || e.code === 'Numpad2') {
          e.preventDefault();
          chooseUpgrade(1);
        } else if (e.code === 'Digit3' || e.code === 'Numpad3') {
          e.preventDefault();
          chooseUpgrade(2);
        } else if (e.code === 'Digit4' || e.code === 'Numpad4') {
          e.preventDefault();
          chooseUpgrade(3);
        }
      } else if (e.code === 'Escape') {
        if (!el.codex.classList.contains('hidden')) closeCodex();
        else if (!el.leaderboard.classList.contains('hidden')) closeLeaderboard();
        else if (!el.help.classList.contains('hidden')) closeHelp();
        else if (el.characters && !el.characters.classList.contains('hidden')) closeCharacters();
        else if (game.state === 'playing' || game.state === 'paused') togglePause();
      }
    });

    window.addEventListener('keyup', (e) => {
      if (game) game.keys[e.code] = false;
    });

    window.addEventListener('blur', () => {
      if (game) {
        game.keys = {};
        if (game.state === 'playing') resetJoystick();
      }
    });

    window.addEventListener('pointerdown', ensureAudio, { passive: true });

    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', resize);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', resize);
    }

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (game && game.state === 'playing') pauseGame();
      } else if (game && game.state === 'home') {
        updateHomeUI();
      }
    });

    setInterval(() => {
      if (game && game.state === 'home' && dateKey() !== lastHomeDate) {
        updateHomeUI();
      }
    }, 20000);
  }

  // ---------- init ----------

  function init() {
    save = loadSave();
    ensurePlayerIdentity();
    game = createGameState();
    makeStars();
    resize();
    bindEvents();
    updateMuteUI();
    updateControlModeUI();
    syncControlBand();
    updateHomeUI();
    last = performance.now();
    requestAnimationFrame(frame);

    window.__dailyRun = {
      get game() {
        return game;
      },
      startRun,
      endRun,
      showHome,
      checkLevelUp,
      openUpgrade,
      chooseUpgrade,
      applyUpgrade,
      previewUpgrade,
      applyEndlessBuff,
      clearEndlessBuff,
      upgrades: UPGRADES,
      endlessBuffs: ENDLESS_BUFFS,
      spawnBoss,
      killBoss,
      spawnEnemy,
      damageEnemy,
      damageBoss,
      damagePlayer,
      update,
      buildSchedule,
      buildEndlessSchedule,
      rollUpgradeOptions,
      levelCap,
      xpToNext,
      threatLevelAt,
      enemyLimit,
      enemyThreatDamage,
      spawnItem,
      applyItem,
      dash,
      checkEvolutions,
      openCodex,
      closeCodex,
      renderCodex,
      updatePauseStats,
      weekKey,
      pickAffixes,
      setHomeMode,
      effectiveControlMode,
      toggleControlMode,
      openCharacters,
      closeCharacters,
      selectCharacter,
      selectWeapon,
      setLoadoutTab,
      characters: CHARACTERS,
      weapons: WEAPONS,
      openLeaderboard,
      closeLeaderboard,
      uploadScore,
      fetchLeaderboardData,
      shareText,
      dateKey
    };
  }

  init();
})();
