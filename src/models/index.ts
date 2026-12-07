import sequelize from '../config/db';
import { initUser, User } from './User';
import { initDefinitionAttribute, DefinitionAttribute } from './DefinitionAttribute';
import { initDefinitionSkill, DefinitionSkill } from './DefinitionSkill';
import { initDefinitionArchetype, DefinitionArchetype } from './DefinitionArchetype';
import { initDefinitionMeritFlaw, DefinitionMeritFlaw } from './DefinitionMeritFlaw';
import { initDefinitionEquipment, DefinitionEquipment } from './DefinitionEquipment';
import { initDefinitionBackground, DefinitionBackground } from './DefinitionBackground';
import { initDefinitionClan, DefinitionClan } from './DefinitionClan';
import { initDefinitionPredator, DefinitionPredator } from './DefinitionPredator';
import { initDefinitionResonance, DefinitionResonance } from './DefinitionResonance';
import { initDefinitionDiscipline, DefinitionDiscipline } from './DefinitionDiscipline';
import { initDefinitionDisciplinePower, DefinitionDisciplinePower } from './DefinitionDisciplinePower';
import { initDefinitionBloodPotency, DefinitionBloodPotency } from './DefinitionBloodPotency';
import { initCharacterVampire, CharacterVampire } from './CharacterVampire';
import { initCharacterVampireAttribute, CharacterVampireAttribute } from './CharacterVampireAttribute';
import { initCharacterVampireSkill, CharacterVampireSkill } from './CharacterVampireSkill';
import { initCharacterVampireDiscipline, CharacterVampireDiscipline } from './CharacterVampireDiscipline';
import { initCharacterVampirePower, CharacterVampirePower } from './CharacterVampirePower';
import { initCharacterVampireMeritFlaw, CharacterVampireMeritFlaw } from './CharacterVampireMeritFlaw';
import { initCharacterVampireBackground, CharacterVampireBackground } from './CharacterVampireBackground';
import { initCharacterVampireEquipment, CharacterVampireEquipment } from './CharacterVampireEquipment';
import { initCreationPackage, CreationPackage } from './CreationPackage';
import { initCreationPackageItem, CreationPackageItem } from './CreationPackageItem';
import { initDefinitionLocation, DefinitionLocation } from './DefinitionLocation';
import CharacterKnownLocation from './CharacterKnownLocation';
import CharacterHaven from './CharacterHaven';
import DefinitionMissionIdle from './DefinitionMissionIdle';
import CharacterActiveMission from './CharacterActiveMission';
import { DefinitionMissionIdleAction, initDefinitionMissionIdleAction } from './DefinitionMissionIdleAction';
import DefinitionMissionActionRule from './DefinitionMissionActionRule';
import DefinitionStoryAdventure from './DefinitionStoryAdventure';
import DefinitionStoryNode from './DefinitionStoryNode';
import DefinitionStoryChoice from './DefinitionStoryChoice';
import DefinitionStoryTheme from './DefinitionStoryTheme';
import CharacterStoryProgress from './CharacterStoryProgress';
import CharacterActivityLog from './CharacterActivityLog';
import { initFamilyCharacter, FamilyCharacter } from './FamilyCharacter';
import { initFamilyTask, FamilyTask } from './FamilyTask';
import { initFamilyTaskLog, FamilyTaskLog } from './FamilyTaskLog';
import { initFamilyBattle, FamilyBattle } from './FamilyBattle';
import { initFamilyBattleParticipant, FamilyBattleParticipant } from './FamilyBattleParticipant';
import { initFamilyShopItem, FamilyShopItem } from './FamilyShopItem';
import { FamilyClassSkill, initFamilyClassSkill } from './FamilyClassSkill';
import { initFamilyCharacterSkill, FamilyCharacterSkill } from './FamilyCharacterSkill';

// WoD Multi-System Catalogs (W5, H5, M20)
import DefinitionWerewolfAuspice from './DefinitionWerewolfAuspice';
import DefinitionWerewolfTribe from './DefinitionWerewolfTribe';
import DefinitionWerewolfGift from './DefinitionWerewolfGift';
import DefinitionWerewolfRite from './DefinitionWerewolfRite';
import DefinitionHunterCreed from './DefinitionHunterCreed';
import DefinitionHunterEdge from './DefinitionHunterEdge';
import DefinitionHunterPerk from './DefinitionHunterPerk';
import DefinitionMageTradition from './DefinitionMageTradition';
import DefinitionMageSphere from './DefinitionMageSphere';
import DefinitionMageRote from './DefinitionMageRote';

// Multi-Species Characters & Population
import CharacterHuman from './CharacterHuman';
import CharacterHunter from './CharacterHunter';
import CharacterWerewolf from './CharacterWerewolf';
import CharacterMage from './CharacterMage';

// Shared Polymorphic Associative Tables
import CharacterEntityAttribute from './CharacterEntityAttribute';
import CharacterEntitySkill from './CharacterEntitySkill';
import CharacterEntityBackground from './CharacterEntityBackground';
import CharacterEntityMeritFlaw from './CharacterEntityMeritFlaw';
import CharacterEntityEquipment from './CharacterEntityEquipment';

// Species-Specific Powers & World Relationships
import CharacterHunterEdge from './CharacterHunterEdge';
import CharacterWerewolfGift from './CharacterWerewolfGift';
import CharacterWerewolfRite from './CharacterWerewolfRite';
import CharacterMageSphere from './CharacterMageSphere';
import CharacterMageRote from './CharacterMageRote';
import WorldRelationship from './WorldRelationship';
import WorldDistrictState from './WorldDistrictState';
import WorldNewsFeed from './WorldNewsFeed';
import WorldDirectorRule from './WorldDirectorRule';
import CharacterStatusTag from './CharacterStatusTag';
import DefinitionAction from './DefinitionAction';
import DefinitionCombatSkill from './DefinitionCombatSkill';
import DefinitionArena from './DefinitionArena';
import DefinitionArenaNpc from './DefinitionArenaNpc';
import CharacterCombatSkill from './CharacterCombatSkill';
import CharacterCombatSession from './CharacterCombatSession';

// Initialize models
initUser(sequelize);
initDefinitionAttribute(sequelize);
initDefinitionSkill(sequelize);
initDefinitionArchetype(sequelize);
initDefinitionMeritFlaw(sequelize);
initDefinitionEquipment(sequelize);
initDefinitionBackground(sequelize);
initDefinitionClan(sequelize);
initDefinitionPredator(sequelize);
initDefinitionResonance(sequelize);
initDefinitionDiscipline(sequelize);
initDefinitionDisciplinePower(sequelize);
initDefinitionBloodPotency(sequelize);
initCharacterVampire(sequelize);
initCharacterVampireAttribute(sequelize);
initCharacterVampireSkill(sequelize);
initCharacterVampireDiscipline(sequelize);
initCharacterVampirePower(sequelize);
initCharacterVampireMeritFlaw(sequelize);
initCharacterVampireBackground(sequelize);
initCharacterVampireEquipment(sequelize);
initCreationPackage(sequelize);
initCreationPackageItem(sequelize);
initDefinitionLocation(sequelize);
initDefinitionMissionIdleAction(sequelize);
initFamilyCharacter(sequelize);
initFamilyTask(sequelize);
initFamilyTaskLog(sequelize);
initFamilyBattle(sequelize);
initFamilyBattleParticipant(sequelize);
initFamilyShopItem(sequelize);
initFamilyClassSkill(sequelize);
initFamilyCharacterSkill(sequelize);

// Family Skills Associations
FamilyCharacter.hasMany(FamilyCharacterSkill, { foreignKey: 'characterId' });
FamilyCharacterSkill.belongsTo(FamilyCharacter, { foreignKey: 'characterId' });
FamilyClassSkill.hasMany(FamilyCharacterSkill, { foreignKey: 'skillId' });
FamilyCharacterSkill.belongsTo(FamilyClassSkill, { foreignKey: 'skillId' });

// Existing associations
DefinitionLocation.hasMany(DefinitionLocation, { as: 'children', foreignKey: 'parentId' });
DefinitionLocation.belongsTo(DefinitionLocation, { as: 'parent', foreignKey: 'parentId' });

// Associations
DefinitionDiscipline.hasMany(DefinitionDisciplinePower, { foreignKey: 'definitionDisciplineId' });
DefinitionDisciplinePower.belongsTo(DefinitionDiscipline, { foreignKey: 'definitionDisciplineId' });

// --- Creation Packages Associations ---
CreationPackage.hasMany(CreationPackageItem, { foreignKey: 'packageId' });
CreationPackageItem.belongsTo(CreationPackage, { foreignKey: 'packageId' });

// --- Arena NPCs Associations ---
DefinitionArena.hasMany(DefinitionArenaNpc, { as: 'npcs', foreignKey: 'arenaId', onDelete: 'CASCADE' });
DefinitionArenaNpc.belongsTo(DefinitionArena, { as: 'arena', foreignKey: 'arenaId' });

// --- CharacterVampire Associations ---
User.hasMany(CharacterVampire, { foreignKey: 'userId' });
CharacterVampire.belongsTo(User, { foreignKey: 'userId' });

DefinitionClan.hasMany(CharacterVampire, { foreignKey: 'clanId' });
CharacterVampire.belongsTo(DefinitionClan, { foreignKey: 'clanId' });

DefinitionPredator.hasMany(CharacterVampire, { foreignKey: 'predatorId' });
CharacterVampire.belongsTo(DefinitionPredator, { foreignKey: 'predatorId' });

DefinitionResonance.hasMany(CharacterVampire, { foreignKey: 'resonanceId' });
CharacterVampire.belongsTo(DefinitionResonance, { foreignKey: 'resonanceId' });

DefinitionBloodPotency.hasMany(CharacterVampire, { foreignKey: 'bloodPotencyId' });
CharacterVampire.belongsTo(DefinitionBloodPotency, { foreignKey: 'bloodPotencyId' });

CharacterVampire.belongsTo(DefinitionLocation, { as: 'homeLocation', foreignKey: 'homeLocationId', constraints: false });
CharacterVampire.belongsTo(DefinitionLocation, { as: 'currentLocation', foreignKey: 'currentLocationId', constraints: false });

// Associative Tables
CharacterVampire.hasMany(CharacterVampireAttribute, { foreignKey: 'characterVampireId' });
CharacterVampireAttribute.belongsTo(CharacterVampire, { foreignKey: 'characterVampireId' });
CharacterVampireAttribute.belongsTo(DefinitionAttribute, { foreignKey: 'definitionAttributeId' });

CharacterVampire.hasMany(CharacterVampireSkill, { foreignKey: 'characterVampireId' });
CharacterVampireSkill.belongsTo(CharacterVampire, { foreignKey: 'characterVampireId' });
CharacterVampireSkill.belongsTo(DefinitionSkill, { foreignKey: 'definitionSkillId' });

CharacterVampire.hasMany(CharacterVampireDiscipline, { foreignKey: 'characterVampireId' });
CharacterVampireDiscipline.belongsTo(CharacterVampire, { foreignKey: 'characterVampireId' });
CharacterVampireDiscipline.belongsTo(DefinitionDiscipline, { foreignKey: 'definitionDisciplineId' });

CharacterVampire.hasMany(CharacterVampirePower, { foreignKey: 'characterVampireId' });
CharacterVampirePower.belongsTo(CharacterVampire, { foreignKey: 'characterVampireId' });
CharacterVampirePower.belongsTo(DefinitionDisciplinePower, { foreignKey: 'definitionDisciplinePowerId' });

CharacterVampire.hasMany(CharacterVampireMeritFlaw, { foreignKey: 'characterVampireId' });
CharacterVampireMeritFlaw.belongsTo(CharacterVampire, { foreignKey: 'characterVampireId' });
CharacterVampireMeritFlaw.belongsTo(DefinitionMeritFlaw, { foreignKey: 'definitionMeritFlawId' });

CharacterVampire.hasMany(CharacterVampireBackground, { foreignKey: 'characterVampireId' });
CharacterVampireBackground.belongsTo(CharacterVampire, { foreignKey: 'characterVampireId' });
CharacterVampireBackground.belongsTo(DefinitionBackground, { foreignKey: 'definitionBackgroundId' });

CharacterVampire.hasMany(CharacterVampireEquipment, { foreignKey: 'characterVampireId' });
CharacterVampireEquipment.belongsTo(CharacterVampire, { foreignKey: 'characterVampireId' });
CharacterVampireEquipment.belongsTo(DefinitionEquipment, { foreignKey: 'definitionEquipmentId' });

// --- New Modules Associations ---
CharacterVampire.hasMany(CharacterKnownLocation, { foreignKey: 'characterId' });
CharacterKnownLocation.belongsTo(CharacterVampire, { foreignKey: 'characterId' });
DefinitionLocation.hasMany(CharacterKnownLocation, { foreignKey: 'locationId' });
CharacterKnownLocation.belongsTo(DefinitionLocation, { foreignKey: 'locationId' });

CharacterVampire.hasOne(CharacterHaven, { as: 'Haven', foreignKey: 'characterId' });
CharacterHaven.belongsTo(CharacterVampire, { foreignKey: 'characterId' });
DefinitionLocation.hasMany(CharacterHaven, { foreignKey: 'locationId' });
CharacterHaven.belongsTo(DefinitionLocation, { foreignKey: 'locationId' });

CharacterVampire.hasMany(CharacterActiveMission, { foreignKey: 'characterId' });
CharacterActiveMission.belongsTo(CharacterVampire, { foreignKey: 'characterId' });
DefinitionMissionIdle.hasMany(CharacterActiveMission, { foreignKey: 'definitionMissionIdleId' });
CharacterActiveMission.belongsTo(DefinitionMissionIdle, { foreignKey: 'definitionMissionIdleId' });


DefinitionMissionIdle.hasMany(DefinitionMissionIdleAction, { as: 'Actions', foreignKey: 'missionId' });
DefinitionMissionIdleAction.belongsTo(DefinitionMissionIdle, { foreignKey: 'missionId' });

DefinitionMissionIdleAction.hasMany(DefinitionMissionActionRule, { as: 'Rules', foreignKey: 'action_id', constraints: false });
DefinitionMissionActionRule.belongsTo(DefinitionMissionIdleAction, { as: 'Action', foreignKey: 'action_id', constraints: false });

DefinitionLocation.hasMany(DefinitionMissionIdle, { as: 'missions', foreignKey: 'locationId' });
DefinitionMissionIdle.belongsTo(DefinitionLocation, { foreignKey: 'locationId' });

// --- Story Adventure Associations ---
DefinitionStoryAdventure.hasMany(DefinitionStoryNode, { as: 'nodes', foreignKey: 'adventureId' });
DefinitionStoryNode.belongsTo(DefinitionStoryAdventure, { foreignKey: 'adventureId' });

DefinitionStoryNode.hasMany(DefinitionStoryChoice, { as: 'choices', foreignKey: 'nodeId' });
DefinitionStoryChoice.belongsTo(DefinitionStoryNode, { foreignKey: 'nodeId' });

DefinitionStoryTheme.hasMany(DefinitionStoryNode, { as: 'nodes', foreignKey: 'themeId' });
DefinitionStoryNode.belongsTo(DefinitionStoryTheme, { as: 'theme', foreignKey: 'themeId' });

DefinitionStoryTheme.hasMany(DefinitionStoryChoice, { as: 'choices', foreignKey: 'themeId' });
DefinitionStoryChoice.belongsTo(DefinitionStoryTheme, { as: 'theme', foreignKey: 'themeId' });

CharacterVampire.hasMany(CharacterStoryProgress, { foreignKey: 'characterId' });
CharacterStoryProgress.belongsTo(CharacterVampire, { foreignKey: 'characterId' });

DefinitionStoryAdventure.hasMany(CharacterStoryProgress, { foreignKey: 'adventureId' });
CharacterStoryProgress.belongsTo(DefinitionStoryAdventure, { foreignKey: 'adventureId' });

DefinitionStoryNode.hasMany(CharacterStoryProgress, { foreignKey: 'currentNodeId' });
CharacterStoryProgress.belongsTo(DefinitionStoryNode, { foreignKey: 'currentNodeId' });

CharacterVampire.hasMany(CharacterActivityLog, { as: 'activityLogs', foreignKey: 'characterId' });
CharacterActivityLog.belongsTo(CharacterVampire, { as: 'character', foreignKey: 'characterId' });

// --- Family System Associations ---
User.hasOne(FamilyCharacter, { as: 'familyCharacter', foreignKey: 'userId' });
FamilyCharacter.belongsTo(User, { as: 'user', foreignKey: 'userId' });

FamilyCharacter.hasMany(FamilyTaskLog, { as: 'taskLogs', foreignKey: 'characterId' });
import { FamilyLocation, initFamilyLocation } from './FamilyLocation';
import { FamilyActiveMission, initFamilyActiveMission } from './FamilyActiveMission';
import { FamilyStoryAdventure, initFamilyStoryAdventure } from './FamilyStoryAdventure';
import { FamilyStoryNode, initFamilyStoryNode } from './FamilyStoryNode';
import { FamilyStoryChoice, initFamilyStoryChoice } from './FamilyStoryChoice';
import { FamilyAchievement, initFamilyAchievement } from './FamilyAchievement';

initFamilyLocation(sequelize);
initFamilyActiveMission(sequelize);
initFamilyStoryAdventure(sequelize);
initFamilyStoryNode(sequelize);
initFamilyStoryChoice(sequelize);
initFamilyAchievement(sequelize);

FamilyTaskLog.belongsTo(FamilyCharacter, { as: 'character', foreignKey: 'characterId' });

FamilyTask.hasMany(FamilyTaskLog, { as: 'logs', foreignKey: 'taskId' });
FamilyTaskLog.belongsTo(FamilyTask, { as: 'task', foreignKey: 'taskId' });

FamilyBattle.hasMany(FamilyBattleParticipant, { as: 'participants', foreignKey: 'battleId' });
FamilyBattleParticipant.belongsTo(FamilyBattle, { as: 'battle', foreignKey: 'battleId' });

FamilyCharacter.hasMany(FamilyBattleParticipant, { as: 'battles', foreignKey: 'characterId' });
FamilyBattleParticipant.belongsTo(FamilyCharacter, { as: 'character', foreignKey: 'characterId' });

FamilyStoryAdventure.hasMany(FamilyStoryNode, { as: 'nodes', foreignKey: 'adventureId' });
FamilyStoryNode.belongsTo(FamilyStoryAdventure, { as: 'adventure', foreignKey: 'adventureId' });

FamilyStoryNode.hasMany(FamilyStoryChoice, { as: 'choices', foreignKey: 'nodeRecordId' });
FamilyStoryChoice.belongsTo(FamilyStoryNode, { as: 'node', foreignKey: 'nodeRecordId' });

// --- WoD Multi-System Catalog Associations (constraints: false) ---
DefinitionWerewolfAuspice.hasMany(DefinitionWerewolfGift, { as: 'gifts', foreignKey: 'auspiceId', constraints: false });
DefinitionWerewolfGift.belongsTo(DefinitionWerewolfAuspice, { as: 'auspice', foreignKey: 'auspiceId', constraints: false });

DefinitionWerewolfTribe.hasMany(DefinitionWerewolfGift, { as: 'gifts', foreignKey: 'tribeId', constraints: false });
DefinitionWerewolfGift.belongsTo(DefinitionWerewolfTribe, { as: 'tribe', foreignKey: 'tribeId', constraints: false });

DefinitionHunterEdge.hasMany(DefinitionHunterPerk, { as: 'perks', foreignKey: 'edgeId', constraints: false });
DefinitionHunterPerk.belongsTo(DefinitionHunterEdge, { as: 'edge', foreignKey: 'edgeId', constraints: false });

DefinitionMageTradition.hasMany(DefinitionMageRote, { as: 'rotes', foreignKey: 'traditionId', constraints: false });
DefinitionMageRote.belongsTo(DefinitionMageTradition, { as: 'tradition', foreignKey: 'traditionId', constraints: false });

// --- CharacterHuman Associations (constraints: false) ---
User.hasMany(CharacterHuman, { foreignKey: 'userId', constraints: false });
CharacterHuman.belongsTo(User, { as: 'user', foreignKey: 'userId', constraints: false });
CharacterHuman.belongsTo(DefinitionLocation, { as: 'homeLocation', foreignKey: 'homeLocationId', constraints: false });
CharacterHuman.belongsTo(DefinitionLocation, { as: 'currentLocation', foreignKey: 'currentLocationId', constraints: false });
CharacterHuman.belongsTo(DefinitionResonance, { as: 'resonance', foreignKey: 'resonanceId', constraints: false });
CharacterHuman.belongsTo(CharacterVampire, { as: 'domitorVampire', foreignKey: 'domitorVampireId', constraints: false });
CharacterHuman.belongsTo(DefinitionDiscipline, { as: 'ghoulDiscipline', foreignKey: 'ghoulDisciplineId', constraints: false });

// --- CharacterHunter Associations (constraints: false) ---
User.hasMany(CharacterHunter, { foreignKey: 'userId', constraints: false });
CharacterHunter.belongsTo(User, { as: 'user', foreignKey: 'userId', constraints: false });
CharacterHunter.belongsTo(DefinitionLocation, { as: 'homeLocation', foreignKey: 'homeLocationId', constraints: false });
CharacterHunter.belongsTo(DefinitionLocation, { as: 'currentLocation', foreignKey: 'currentLocationId', constraints: false });
CharacterHunter.belongsTo(DefinitionHunterCreed, { as: 'creed', foreignKey: 'creedId', constraints: false });

CharacterHunter.hasMany(CharacterHunterEdge, { as: 'edges', foreignKey: 'characterHunterId', constraints: false });
CharacterHunterEdge.belongsTo(CharacterHunter, { as: 'hunter', foreignKey: 'characterHunterId', constraints: false });
CharacterHunterEdge.belongsTo(DefinitionHunterEdge, { as: 'definitionEdge', foreignKey: 'definitionHunterEdgeId', constraints: false });

// --- CharacterWerewolf Associations (constraints: false) ---
User.hasMany(CharacterWerewolf, { foreignKey: 'userId', constraints: false });
CharacterWerewolf.belongsTo(User, { as: 'user', foreignKey: 'userId', constraints: false });
CharacterWerewolf.belongsTo(DefinitionLocation, { as: 'homeLocation', foreignKey: 'homeLocationId', constraints: false });
CharacterWerewolf.belongsTo(DefinitionLocation, { as: 'currentLocation', foreignKey: 'currentLocationId', constraints: false });
CharacterWerewolf.belongsTo(DefinitionWerewolfAuspice, { as: 'auspice', foreignKey: 'auspiceId', constraints: false });
CharacterWerewolf.belongsTo(DefinitionWerewolfTribe, { as: 'tribe', foreignKey: 'tribeId', constraints: false });

CharacterWerewolf.hasMany(CharacterWerewolfGift, { as: 'gifts', foreignKey: 'characterWerewolfId', constraints: false });
CharacterWerewolfGift.belongsTo(CharacterWerewolf, { as: 'werewolf', foreignKey: 'characterWerewolfId', constraints: false });
CharacterWerewolfGift.belongsTo(DefinitionWerewolfGift, { as: 'definitionGift', foreignKey: 'definitionWerewolfGiftId', constraints: false });

CharacterWerewolf.hasMany(CharacterWerewolfRite, { as: 'rites', foreignKey: 'characterWerewolfId', constraints: false });
CharacterWerewolfRite.belongsTo(CharacterWerewolf, { as: 'werewolf', foreignKey: 'characterWerewolfId', constraints: false });
CharacterWerewolfRite.belongsTo(DefinitionWerewolfRite, { as: 'definitionRite', foreignKey: 'definitionWerewolfRiteId', constraints: false });

// --- CharacterMage Associations (constraints: false) ---
User.hasMany(CharacterMage, { foreignKey: 'userId', constraints: false });
CharacterMage.belongsTo(User, { as: 'user', foreignKey: 'userId', constraints: false });
CharacterMage.belongsTo(DefinitionLocation, { as: 'homeLocation', foreignKey: 'homeLocationId', constraints: false });
CharacterMage.belongsTo(DefinitionLocation, { as: 'currentLocation', foreignKey: 'currentLocationId', constraints: false });
CharacterMage.belongsTo(DefinitionMageTradition, { as: 'tradition', foreignKey: 'traditionId', constraints: false });

CharacterMage.hasMany(CharacterMageSphere, { as: 'spheres', foreignKey: 'characterMageId', constraints: false });
CharacterMageSphere.belongsTo(CharacterMage, { as: 'mage', foreignKey: 'characterMageId', constraints: false });
CharacterMageSphere.belongsTo(DefinitionMageSphere, { as: 'definitionSphere', foreignKey: 'definitionMageSphereId', constraints: false });

CharacterMage.hasMany(CharacterMageRote, { as: 'rotes', foreignKey: 'characterMageId', constraints: false });
CharacterMageRote.belongsTo(CharacterMage, { as: 'mage', foreignKey: 'characterMageId', constraints: false });
CharacterMageRote.belongsTo(DefinitionMageRote, { as: 'definitionRote', foreignKey: 'definitionMageRoteId', constraints: false });

// --- Shared Polymorphic Entity Tables -> Legacy Definition Tables (constraints: false) ---
CharacterEntityAttribute.belongsTo(DefinitionAttribute, { as: 'definitionAttribute', foreignKey: 'definitionAttributeId', constraints: false });
CharacterEntitySkill.belongsTo(DefinitionSkill, { as: 'definitionSkill', foreignKey: 'definitionSkillId', constraints: false });
CharacterEntityBackground.belongsTo(DefinitionBackground, { as: 'definitionBackground', foreignKey: 'definitionBackgroundId', constraints: false });
CharacterEntityMeritFlaw.belongsTo(DefinitionMeritFlaw, { as: 'definitionMeritFlaw', foreignKey: 'definitionMeritFlawId', constraints: false });
CharacterEntityEquipment.belongsTo(DefinitionEquipment, { as: 'definitionEquipment', foreignKey: 'definitionEquipmentId', constraints: false });

// --- World Director Associations (constraints: false) ---
DefinitionLocation.hasOne(WorldDistrictState, { as: 'districtState', foreignKey: 'districtId', constraints: false });
WorldDistrictState.belongsTo(DefinitionLocation, { as: 'district', foreignKey: 'districtId', constraints: false });

WorldNewsFeed.belongsTo(DefinitionLocation, { as: 'district', foreignKey: 'districtId', constraints: false });
WorldNewsFeed.belongsTo(CharacterVampire, { as: 'relatedCharacter', foreignKey: 'relatedCharacterId', constraints: false });
WorldNewsFeed.belongsTo(WorldDirectorRule, { as: 'rule', foreignKey: 'ruleId', constraints: false });

CharacterVampire.hasMany(CharacterStatusTag, { as: 'statusTags', foreignKey: 'characterId', constraints: false });
CharacterStatusTag.belongsTo(CharacterVampire, { as: 'character', foreignKey: 'characterId', constraints: false });
CharacterStatusTag.belongsTo(DefinitionLocation, { as: 'district', foreignKey: 'districtId', constraints: false });
CharacterStatusTag.belongsTo(WorldNewsFeed, { as: 'sourceNews', foreignKey: 'sourceNewsId', constraints: false });

// --- Combat Skills & Arena Sessions ---
CharacterVampire.hasMany(CharacterCombatSkill, { as: 'combatSkills', foreignKey: 'characterVampireId' });
CharacterCombatSkill.belongsTo(CharacterVampire, { foreignKey: 'characterVampireId' });
DefinitionCombatSkill.hasMany(CharacterCombatSkill, { foreignKey: 'combatSkillId' });
CharacterCombatSkill.belongsTo(DefinitionCombatSkill, { as: 'skill', foreignKey: 'combatSkillId' });

CharacterVampire.hasMany(CharacterCombatSession, { as: 'combatSessions', foreignKey: 'characterVampireId' });
CharacterCombatSession.belongsTo(CharacterVampire, { foreignKey: 'characterVampireId' });

// --- Modular Arenas (definition_arenas) ---
DefinitionArena.hasMany(DefinitionLocation, { as: 'locations', foreignKey: 'arenaId', constraints: false });
DefinitionLocation.belongsTo(DefinitionArena, { as: 'arena', foreignKey: 'arenaId', constraints: false });

DefinitionArena.hasMany(DefinitionMissionIdleAction, { as: 'missionActions', foreignKey: 'arenaId', constraints: false });
DefinitionMissionIdleAction.belongsTo(DefinitionArena, { as: 'arena', foreignKey: 'arenaId', constraints: false });

DefinitionArena.hasMany(DefinitionStoryChoice, { as: 'storyChoices', foreignKey: 'arenaId', constraints: false });
DefinitionStoryChoice.belongsTo(DefinitionArena, { as: 'arena', foreignKey: 'arenaId', constraints: false });

// Export
export { 
  sequelize, 
  User, 
  DefinitionAttribute, 
  DefinitionSkill, 
  DefinitionArchetype, 
  DefinitionMeritFlaw,
  DefinitionEquipment,
  DefinitionBackground,
  DefinitionClan,
  DefinitionPredator,
  DefinitionResonance,
  DefinitionDiscipline,
  DefinitionDisciplinePower,
  DefinitionBloodPotency,
  CharacterVampire,
  CharacterVampireAttribute,
  CharacterVampireSkill,
  CharacterVampireDiscipline,
  CharacterVampirePower,
  CharacterVampireMeritFlaw,
  CharacterVampireBackground,
  CharacterVampireEquipment,
  CreationPackage,
  CreationPackageItem,
  DefinitionLocation,
  CharacterKnownLocation,
  CharacterHaven,
  DefinitionMissionIdle,
  CharacterActiveMission,
  DefinitionMissionIdleAction,
  DefinitionMissionActionRule,
  DefinitionStoryAdventure,
  DefinitionStoryNode,
  DefinitionStoryChoice,
  DefinitionStoryTheme,
  CharacterStoryProgress,
  CharacterActivityLog,
  FamilyCharacter,
  FamilyTask,
  FamilyTaskLog,
  FamilyBattle,
  FamilyBattleParticipant,
  FamilyShopItem,
  FamilyLocation,
  FamilyActiveMission,
  FamilyStoryAdventure,
  FamilyStoryNode,
  FamilyStoryChoice,
  FamilyAchievement,
  FamilyClassSkill,
  FamilyCharacterSkill,
  DefinitionWerewolfAuspice,
  DefinitionWerewolfTribe,
  DefinitionWerewolfGift,
  DefinitionWerewolfRite,
  DefinitionHunterCreed,
  DefinitionHunterEdge,
  DefinitionHunterPerk,
  DefinitionMageTradition,
  DefinitionMageSphere,
  DefinitionMageRote,
  CharacterHuman,
  CharacterHunter,
  CharacterWerewolf,
  CharacterMage,
  CharacterEntityAttribute,
  CharacterEntitySkill,
  CharacterEntityBackground,
  CharacterEntityMeritFlaw,
  CharacterEntityEquipment,
  CharacterHunterEdge,
  CharacterWerewolfGift,
  CharacterWerewolfRite,
  CharacterMageSphere,
  CharacterMageRote,
  WorldRelationship,
  WorldDistrictState,
  WorldNewsFeed,
  WorldDirectorRule,
  CharacterStatusTag,
  DefinitionAction,
  DefinitionCombatSkill,
  DefinitionArena,
  DefinitionArenaNpc,
  CharacterCombatSkill,
  CharacterCombatSession
};

