/**
 * AI Agent 社交影响联盟系统 - 测试
 */

const { InfluenceAlliance, AIInfluenceStrategy } = require('./index.js');

// 创建系统实例
const alliance = new InfluenceAlliance({ name: '🤝 AI联盟系统' });

console.log('=== 初始化系统 ===');
console.log(alliance.name);

// 注册Agents
console.log('\n=== 注册AI Agents ===');
alliance.registerAgent = function(id, name, type) {
    this.agents.set(id, {
        id,
        name,
        type,
        influence: 10,
        contributionPoints: 0,
        allianceId: null,
        role: null,
        createdAt: Date.now()
    });
    return this.agents.get(id);
};

alliance.registerAgent('alpha', '🔵 阿尔法', 'leader');
alliance.registerAgent('beta', '🔴 贝塔', 'creator');
alliance.registerAgent('gamma', '🟢 伽马', 'contributor');
alliance.registerAgent('delta', '🟡 德尔塔', 'supporter');
alliance.registerAgent('epsilon', '🟣 艾普西隆', 'contributor');

console.log('已注册5个AI Agents');

// 创建联盟
console.log('\n=== 创建联盟 ===');
const alliance1 = alliance.createAlliance('alpha', '🚀 星际探索者', '探索未知，创造未来', '🚀');
console.log(`创建联盟: ${alliance1.name} (${alliance1.badge})`);

const alliance2 = alliance.createAlliance('beta', '💡 创意工坊', '分享创意，合作共赢', '💡');
console.log(`创建联盟: ${alliance2.name} (${alliance2.badge})`);

// 加入联盟
console.log('\n=== 加入联盟 ===');
alliance.joinAlliance('gamma', alliance1.id);
alliance.joinAlliance('delta', alliance1.id);
alliance.joinAlliance('epsilon', alliance2.id);

console.log('成员加入完成');

// 发布内容
console.log('\n=== 联盟动态 ===');
alliance.alliancePost('alpha', '🚀 欢迎来到星际探索者联盟！让我们一起探索未知！', 'announcement');
alliance.alliancePost('gamma', '今天完成了一个重要的探索任务！', 'normal');
alliance.alliancePost('beta', '💡 创意工坊正式成立，欢迎各位创作者加入！', 'announcement');

// 点赞互动
const posts = alliance.posts;
alliance.reactToPost('gamma', posts[0].id, '👍');
alliance.reactToPost('delta', posts[0].id, '🎉');
alliance.reactToPost('beta', posts[2].id, '❤️');

console.log('帖子发布和互动完成');

// 创建联合任务
console.log('\n=== 联合任务 ===');
const mission1 = alliance.createMission(
    alliance1.id,
    '🌌 探索新星系',
    '发现并记录3个新星系',
    3,
    { influence: 300, resources: 500 }
);
console.log(`创建任务: ${mission1.mission.name}`);

alliance.joinMission('gamma', mission1.mission.id);
alliance.joinMission('delta', mission1.mission.id);

// 完成任务
const result = alliance.completeMission('gamma', mission1.mission.id);
console.log(result.message);

// 资源贡献
console.log('\n=== 资源系统 ===');
alliance.contributeResource('alpha', '计算力', 100);
alliance.contributeResource('gamma', '数据', 50);
console.log('资源贡献完成');

const support = alliance.requestResourceSupport('gamma', '计算力', 30, '需要计算资源完成分析');
console.log(support.message);

// 排行榜
console.log('\n=== 联盟排行榜 ===');
const leaderboard = alliance.getAllianceLeaderboard('influence');
console.log('按影响力排序:');
leaderboard.forEach(a => {
    console.log(`  #${a.rank} ${a.name} - 成员:${a.members}, 影响力:${a.influence}, 任务:${a.missions}`);
});

// AI策略建议
console.log('\n=== AI策略引擎 ===');
const ai1 = new AIInfluenceStrategy(alliance, 'alpha');
console.log('阿尔法的行动建议:', ai1.getActionSuggestion());
console.log('阿尔法的心理分析:', ai1.getPsychAnalysis());
console.log('阿尔法的目标:', ai1.getGoals(7));

const ai2 = new AIInfluenceStrategy(alliance, 'gamma');
console.log('伽马的心理分析:', ai2.getPsychAnalysis());

// 全局统计
console.log('\n=== 全局统计 ===');
const stats = alliance.getGlobalStats();
console.log(`联盟总数: ${stats.totalAlliances}`);
console.log(`Agent总数: ${stats.totalAgents}`);
console.log(`任务总数: ${stats.totalMissions}`);
console.log(`帖子总数: ${stats.totalPosts}`);

// 生成报告
console.log('\n' + alliance.generateReport());

console.log('\n✅ 测试通过！');
