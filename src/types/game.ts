export type GameScreen =
  | 'MAIN_MENU'
  | 'CHARACTER_SELECT'
  | 'ERA_SELECT'
  | 'BATTLE'
  | 'VICTORY'
  | 'DEFEAT'
  | 'UPGRADE';

export type EraId = 'sukhothai' | 'ayutthaya' | 'thonburi' | 'rattanakosin';

export type AnimState =
  | 'idle'
  | 'attack'
  | 'defense'
  | 'skill'
  | 'ultimate'
  | 'hurt'
  | 'victory'
  | 'defeat';

export type StanceId = 'crimson' | 'bastion' | 'tempest';

export interface StanceConfig {
  id: StanceId;
  name: string;
  subtitle: string;
  description: string;
  atkBonus: number;
  defBonus: number;
  critBonus: number;
  mpBonus: number;
  accentColor: string;
}

export interface BossConfig {
  id: EraId;
  order: number;
  eraName: string;
  eraYear: string;
  bossName: string;
  bossTitle: string;
  ultimateName: string;
  ultimateDesc: string;
  skillName: string;
  recommendedLevel: number;
  maxHp: number;
  atk: number;
  def: number;
  critRate: number;
  expReward: number;
  goldReward: number;
  themeColor: string;
  auraColor: string;
  description: string;
}

export interface QuizQuestion {
  id: string;
  era: EraId;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  fact: string;
}

export interface PlayerUpgrades {
  atkLevel: number;
  hpLevel: number;
  mpLevel: number;
  defLevel: number;
}

export interface PlayerProgress {
  level: number;
  exp: number;
  gold: number;
  selectedStance: StanceId;
  defeatedEras: EraId[];
  totalWins: number;
  autoBattle: boolean;
  upgrades: PlayerUpgrades;
}

export interface ComputedHeroStats {
  maxHp: number;
  maxMp: number;
  atk: number;
  def: number;
  critRate: number;
}

export interface BattleResult {
  victory: boolean;
  eraId: EraId;
  turnsTaken: number;
  damageDealt: number;
  expEarned: number;
  goldEarned: number;
  leveledUp: boolean;
  newLevel: number;
  ultimatesUsed: number;
  remainingBossHp: number;
  bossMaxHp: number;
}

export interface CombatLogEntry {
  id: number;
  actor: 'player' | 'boss' | 'system';
  text: string;
}

export interface FloatingDamage {
  id: number;
  x: number;
  y: number;
  vy: number;
  text: string;
  subText?: string;
  color: string;
  scale: number;
  life: number;
  maxLife: number;
}
